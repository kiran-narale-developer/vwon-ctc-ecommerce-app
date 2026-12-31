import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv, getSupabaseSecretKey } from "@/lib/supabase/env";

export function createAdminClient() {
  const env = getSupabasePublicEnv();
  const secretKey = getSupabaseSecretKey();

  if (!env || !secretKey) {
    throw new Error("Supabase admin environment variables are not configured.");
  }

  return createClient(env.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
