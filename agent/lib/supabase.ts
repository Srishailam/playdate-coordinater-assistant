import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-side client. Uses the service-role key (kept in env, never shipped to a
// browser) because the agent runs on the server and needs full read/write.
//
// The client is created lazily on first use rather than at import time. eve
// imports every tool module to discover the agent's surface (`eve info`,
// `eve build`, `eve dev`), and creating the client eagerly would throw
// "supabaseUrl is required" before the agent can even boot if env isn't set.
// Lazy creation keeps import safe and turns a missing config into a clear,
// catchable runtime error only when a tool actually queries the database.
let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Supabase isn't configured — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local."
      );
    }
    client = createClient(url, key);
  }
  return client;
}

// A thin proxy so existing tools can keep using `supabase.from(...)` unchanged;
// the real client is built on first property access.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const c = getClient();
    const value = (c as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? value.bind(c) : value;
  },
});
