import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "See which children are currently playing and at which park. Optionally filter to one park. Use to answer 'who's out?', to find a child's friends, or to reason about which park to suggest. This only reads what parents have shared — never live location.",
  inputSchema: z.object({
    parkName: z
      .string()
      .optional()
      .describe("Optional: only show this park."),
  }),
  async execute({ parkName }) {
    let query = supabase
      .from("checkins")
      .select("expected_end, kids(name), parks(name)")
      .eq("status", "active");

    const { data, error } = await query;
    if (error) return { error: error.message };

    let rows = (data ?? []).map((r: any) => ({
      child: r.kids?.name,
      park: r.parks?.name,
      until: r.expected_end,
    }));

    if (parkName) {
      rows = rows.filter((r: any) =>
        r.park?.toLowerCase().includes(parkName.toLowerCase())
      );
    }

    return { activeNow: rows, count: rows.length };
  },
});
