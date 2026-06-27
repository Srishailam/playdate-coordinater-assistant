import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Mark that a child has left / gone home, ending their current check-in. Use when a parent says they're leaving, heading home, or cancelling.",
  inputSchema: z.object({
    kidName: z.string().describe("The child's name, as on the roster."),
  }),
  async execute({ kidName }) {
    const { data: kid } = await supabase
      .from("kids")
      .select("id")
      .ilike("name", `%${kidName}%`)
      .maybeSingle();
    if (!kid) return { error: `No child named "${kidName}" on the roster.` };

    const { data, error } = await supabase
      .from("checkins")
      .update({ ended_at: new Date().toISOString(), status: "ended" })
      .eq("kid_id", kid.id)
      .eq("status", "active")
      .select("id");

    if (error) return { error: error.message };
    if (!data?.length) return { ok: true, note: "No active check-in to end." };
    return { ok: true, ended: data.length };
  },
});
