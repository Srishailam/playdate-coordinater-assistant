import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Get the class roster: each child plus the parent to contact. Use to resolve a name the parent mentions, to know who counts as a classmate, or to find who to notify. Returns everyone unless a name filter is given.",
  inputSchema: z.object({
    name: z
      .string()
      .optional()
      .describe("Optional: filter to one child by (partial) name."),
  }),
  async execute({ name }) {
    let query = supabase
      .from("kids")
      .select("id, name, parent_name, parent_email");

    if (name) query = query.ilike("name", `%${name}%`);

    const { data, error } = await query.order("name");
    if (error) return { error: error.message };
    return { classmates: data };
  },
});
