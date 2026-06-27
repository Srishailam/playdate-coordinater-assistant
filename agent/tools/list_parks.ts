import { defineTool } from "eve/tools";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "List the parks in Secaucus with their names and details. Use when you need to know which parks exist or describe one.",
  inputSchema: z.object({}),
  async execute() {
    const { data, error } = await supabase
      .from("parks")
      .select("id, name, address, features")
      .order("name");

    if (error) return { error: error.message };
    return { parks: data };
  },
});
