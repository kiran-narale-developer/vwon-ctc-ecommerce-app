import { NextResponse } from "next/server";
import {
  GENERIC_AUTH_ERROR,
  isAllowedUsername,
  normalizeUsername,
  usernameToEmail,
} from "@/lib/auth/usernames";
import { consumeLoginAttempt, getClientKey } from "@/lib/auth/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

function invalidCredentials() {
  return NextResponse.json(
    {
      error: {
        code: "AUTH_INVALID",
        message: GENERIC_AUTH_ERROR,
      },
    },
    { status: 401 },
  );
}

export async function POST(request) {
  if (!getSupabasePublicEnv()) {
    return NextResponse.json(
      {
        error: {
          code: "AUTH_UNAVAILABLE",
          message: "Authentication is not configured.",
        },
      },
      { status: 503 },
    );
  }

  const rate = consumeLoginAttempt(getClientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many login attempts. Try again later.",
        },
      },
      { status: 429 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return invalidCredentials();
  }

  const username = normalizeUsername(body?.username);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!isAllowedUsername(username) || !password) {
    return invalidCredentials();
  }

  const email = usernameToEmail(username);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return invalidCredentials();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile) {
    await supabase.auth.signOut();
    return invalidCredentials();
  }

  return NextResponse.json({
    data: {
      username: profile.username,
      displayName: profile.display_name,
      role: profile.role,
    },
  });
}
