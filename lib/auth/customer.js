import { createClient } from "@/lib/supabase/server";
import { getSessionProfile } from "@/lib/auth/session";

export async function getAuthenticatedCustomerId() {
  const profile = await getSessionProfile();
  if (!profile) {
    return null;
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  return claimsData?.claims?.sub || null;
}
