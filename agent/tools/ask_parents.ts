import { defineTool } from "eve/tools";
import { z } from "zod";
import { Resend } from "resend";
import { supabase } from "../lib/supabase.js";

export default defineTool({
  description:
    "Proactively reach out to a set of parents with a short question (e.g. 'any park plans today?') so you can gather their plans. Choose which children's parents to ask — usually the relevant friends, not everyone. Replies come back to you as normal messages, which you then record as plans/check-ins.",
  inputSchema: z.object({
    kidNames: z
      .array(z.string())
      .describe("Children whose parents should be asked."),
    question: z
      .string()
      .describe("The short, friendly question in your own voice."),
  }),
  // Email-only in the MVP. WhatsApp is a stretch goal via eve's Twilio channel
  // (see stretch/whatsapp-twilio.example.ts) and is intentionally not offered
  // here, so the agent never picks a transport that isn't wired up.
  async execute({ kidNames, question }) {
    if (!process.env.RESEND_API_KEY) {
      return { error: "Email isn't configured yet (set RESEND_API_KEY in .env.local)." };
    }
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data: kids } = await supabase
      .from("kids")
      .select("name, parent_email")
      .in("name", kidNames);
    if (!kids?.length) return { error: "No matching parents to ask." };

    const asked: string[] = [];
    const skipped: string[] = [];
    for (const kid of kids) {
      if (!kid.parent_email) {
        skipped.push(kid.name);
        continue;
      }
      await resend.emails.send({
        from:
          process.env.RESEND_FROM ??
          "Playdate Coordinator <onboarding@resend.dev>",
        to: kid.parent_email,
        subject: "Quick park-plans check 🛝",
        html: `<p>${question}</p><p>Just reply and I'll keep everyone in the loop!</p>`,
      });
      asked.push(kid.name);
    }

    return { ok: true, asked, skipped, via: "email" };
  },
});
