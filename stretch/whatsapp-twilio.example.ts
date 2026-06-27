// STRETCH GOAL — WhatsApp/SMS via eve's Twilio channel.
//
// This file lives OUTSIDE `agent/` on purpose so eve does NOT load it yet.
// To enable it, move it to `agent/channels/twilio.ts` and fill in credentials.
//
// NOTE: eve has no `eve/channels/whatsapp` export. WhatsApp and SMS both go
// through the Twilio channel (`eve/channels/twilio`). See the bundled docs at
// node_modules/eve/docs/channels/twilio.mdx.
//
// Setup reality check for demo day:
//  - Easiest path is the Twilio WhatsApp *sandbox* (parents join with a code;
//    messaging within the 24h window is relaxed). A production WhatsApp number
//    needs an approved template for cold outbound.
//  - The channel mounts POST /eve/v1/twilio/messages (inbound webhook). Point
//    your Twilio number's Messaging webhook at that public URL.
//  - `allowFrom` is REQUIRED and gates who can reach the agent. Never use "*"
//    without an explicit check inside onText.
//
// Env vars: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
// (or pass credentials: { accountSid, authToken } inline).

import { twilioChannel } from "eve/channels/twilio";

export default twilioChannel({
  // Replace with the parent phone numbers (E.164) you want to allow.
  allowFrom: ["+12015550100", "+12015550101"],
});
