import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export async function getSessionProfile() {
  if (!getSupabasePublicEnv()) {
    return null;
  }

  // Cookie reads can resolve during Partial Prefetching, then Supabase
  // getClaims() calls Date.now() to check token expiry. Await io() so that
  // clock read happens at request time, not in the prerendered shell.
  await io();

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    return null;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("username, display_name, role")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) {
    return null;
  }

  return {
    username: profile.username,
    displayName: profile.display_name,
    role: profile.role,
  };
}
