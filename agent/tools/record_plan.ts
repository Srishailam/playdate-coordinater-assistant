import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Record a parent's PLAN to go to a park later today or another day (not right now). Use for 'we're thinking the park tomorrow afternoon' etc. Park may be undecided. You convert vague time words into an actual date yourself.",
  inputSchema: z.object({
    kidName: z.string().describe("The child's name, as on the roster."),
    playDate: z
      .string()
      .describe("The date of the plan as YYYY-MM-DD (you compute this)."),
    parkName: z
      .string()
      .optional()
      .describe("Park, if decided. Leave empty if undecided."),
    timeNote: z
      .string()
      .optional()
      .describe("Rough time, e.g. 'morning', 'after nap', '3pm'."),
    note: z.string().optional(),
  }),
  async execute({ kidName, playDate, parkName, timeNote, note }) {
    const { data: kid } = await supabase
      .from("kids")
      .select("id")
      .ilike("name", `%${kidName}%`)
      .maybeSingle();
    if (!kid) return { error: `No child named "${kidName}" on the roster.` };

    let parkId: string | null = null;
    if (parkName) {
      const { data: park } = await supabase
        .from("parks")
        .select("id")
        .ilike("name", `%${parkName}%`)
        .maybeSingle();
      parkId = park?.id ?? null;
    }

    const { data, error } = await supabase
      .from("plans")
      .insert({
        kid_id: kid.id,
        park_id: parkId,
        play_date: playDate,
        time_note: timeNote,
        note,
      })
      .select("id")
      .single();

    if (error) return { error: error.message };
    return { ok: true, planId: data.id, parkDecided: !!parkId };
  },
});
