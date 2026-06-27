import { defineAgent } from "eve";
import { createAnthropic } from "@ai-sdk/anthropic";

// Anthropic is co-hosting this event, so the agent's brain is Claude.
// We call Claude directly via @ai-sdk/anthropic (needs ANTHROPIC_API_KEY in
// .env.local) rather than the Vercel AI Gateway, whose free tier blocks this
// model.
//
// baseURL is pinned explicitly: this machine exports
// ANTHROPIC_BASE_URL=http://127.0.0.1:8787 (an unrelated local service that
// 404s on /messages), which @ai-sdk/anthropic would otherwise pick up. Pinning
// the real endpoint makes the agent independent of that stray env var.
//
// To go back to the gateway, swap this for the string
// "anthropic/claude-sonnet-4.6" and set AI_GATEWAY_API_KEY (paid) instead.
// Sonnet is a good balance of speed + reasoning for a live demo; swap to an
// Opus-class model (e.g. anthropic("claude-opus-4-8")) for sharper judgment.
const anthropic = createAnthropic({
  baseURL: "https://api.anthropic.com/v1",
});

export default defineAgent({
  model: anthropic("claude-sonnet-4-6"),
});
