// Preloaded by `npm test`: unit tests must never reach a network (a cloud fallback URL in
// src/lib/supabase.ts once made a test call the cloud check-answer function). Any fetch fails loudly.
globalThis.fetch = async (input) => {
  throw new Error(`NETWORK BLOCKED IN UNIT TESTS: ${typeof input === 'string' ? input : input?.url}`);
};
