import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Look up who is PLANNING to go to a park on a given day (today, tomorrow, etc.). Use to answer 'anyone going tomorrow?' or to gather the picture for a day. Pass the date you computed.",
  inputSchema: z.object({
    playDate: z
      .string()
      .describe("The date to look up as YYYY-MM-DD (you compute this)."),
  }),
  async execute({ playDate }) {
    const { data, error } = await supabase
      .from("plans")
      .select("time_note, note, kids(name), parks(name)")
      .eq("play_date", playDate);

    if (error) return { error: error.message };

    const plans = (data ?? []).map((r: any) => ({
      child: r.kids?.name,
      park: r.parks?.name ?? "undecided",
      time: r.time_note ?? null,
      note: r.note ?? null,
    }));

    return { date: playDate, plans, count: plans.length };
  },
});
