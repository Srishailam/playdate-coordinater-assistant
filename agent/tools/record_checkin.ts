import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Record that a child is now playing at a park. Provide the child's name, the park name, and roughly how long they'll be there. Use this for a fresh check-in.",
  inputSchema: z.object({
    kidName: z.string().describe("The child's name, as on the roster."),
    parkName: z.string().describe("One of the four Secaucus parks."),
    durationMinutes: z
      .number()
      .optional()
      .describe("Roughly how long they'll stay. Defaults to 60."),
  }),
  async execute({ kidName, parkName, durationMinutes = 60 }) {
    const { data: kid } = await supabase
      .from("kids")
      .select("id")
      .ilike("name", `%${kidName}%`)
      .maybeSingle();
    if (!kid) return { error: `No child named "${kidName}" on the roster.` };

    const { data: park } = await supabase
      .from("parks")
      .select("id, name")
      .ilike("name", `%${parkName}%`)
      .maybeSingle();
    if (!park) return { error: `No park matching "${parkName}".` };

    // Close any still-open check-in for this child first.
    await supabase
      .from("checkins")
      .update({ ended_at: new Date().toISOString(), status: "ended" })
      .eq("kid_id", kid.id)
      .eq("status", "active");

    const expectedEnd = new Date(
      Date.now() + durationMinutes * 60_000
    ).toISOString();

    const { data, error } = await supabase
      .from("checkins")
      .insert({
        kid_id: kid.id,
        park_id: park.id,
        started_at: new Date().toISOString(),
        expected_end: expectedEnd,
        status: "active",
      })
      .select("id")
      .single();

    if (error) return { error: error.message };
    return { ok: true, checkinId: data.id, park: park.name, expectedEnd };
  },
});
