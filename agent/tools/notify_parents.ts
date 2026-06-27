import { defineTool } from "eve/tools";
import { z } from "zod";
import { Resend } from "resend";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Send a short, friendly email to the parents of specific children — e.g. to let them know a friend just arrived at a park and invite them to join. Use sparingly and only when it genuinely helps. Pass the children whose parents should be notified.",
  inputSchema: z.object({
    kidNames: z
      .array(z.string())
      .describe("Children whose parents should receive the note."),
    message: z
      .string()
      .describe("The friendly message body, in your own warm voice."),
    subject: z.string().describe("A short email subject line."),
  }),
  async execute({ kidNames, message, subject }) {
    if (!process.env.RESEND_API_KEY) {
      return { error: "Email isn't configured yet (set RESEND_API_KEY in .env.local)." };
    }
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data: kids } = await supabase
      .from("kids")
      .select("name, parent_email")
      .in("name", kidNames);

    if (!kids?.length) return { error: "No matching parents to notify." };

    const sent: string[] = [];
    for (const kid of kids) {
      if (!kid.parent_email) continue;
      await resend.emails.send({
        from:
          process.env.RESEND_FROM ??
          "Playdate Coordinator <onboarding@resend.dev>",
        to: kid.parent_email,
        subject,
        html: `<p>${message}</p>`,
      });
      sent.push(kid.name);
    }
    return { ok: true, notified: sent };
  },
});
