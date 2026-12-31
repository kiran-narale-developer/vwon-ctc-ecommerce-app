import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { loadLocalEnv } from "./load-env.mjs";
import {
  ADMIN_USERNAME,
  studentPasswordFor,
  studentUsernames,
  usernameToEmail,
} from "../lib/auth/usernames.js";

loadLocalEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

const admin =
  url && secretKey
    ? createClient(url, secretKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

async function findUserIdByEmail(email) {
  let page = 1;
  const perPage = 200;

  while (page <= 10) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw error;
    }

    const match = data.users.find((user) => user.email === email);
    if (match) {
      return match.id;
    }

    if (data.users.length < perPage) {
      return null;
    }

    page += 1;
  }

  return null;
}

async function ensureUser({ email, password, username, displayName, role }) {
  const existingId = await findUserIdByEmail(email);
  let userId = existingId;

  if (!userId) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username },
    });

    if (error) {
      throw error;
    }

    userId = data.user.id;
  } else {
    const { error } = await admin.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
      user_metadata: { username },
    });

    if (error) {
      throw error;
    }
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      username,
      display_name: displayName,
      role,
    },
    { onConflict: "id" },
  );

  if (profileError) {
    throw profileError;
  }

  return userId;
}

async function main() {
  const { error: profileCheckError } = await admin
    .from("profiles")
    .select("id")
    .limit(1);

  if (profileCheckError) {
    console.error(
      "The profiles table is not available. Apply supabase/migrations/202612310001_profiles.sql first.",
    );
    console.error(profileCheckError.code || "unknown_code");
    console.error(profileCheckError.message || "unknown_error");
    process.exitCode = 1;
    return;
  }

  const rows = [["account_number", "username", "password", "role"]];

  for (const username of studentUsernames()) {
    const password = studentPasswordFor(username);
    await ensureUser({
      email: usernameToEmail(username),
      password,
      username,
      displayName: username,
      role: "customer",
    });
    rows.push([username.replace("Username", ""), username, password, "customer"]);
  }

  const adminPassword = `Adm-${randomBytes(9).toString("base64url")}`;
  await ensureUser({
    email: usernameToEmail(ADMIN_USERNAME),
    password: adminPassword,
    username: ADMIN_USERNAME,
    displayName: "Vwon CTC Admin",
    role: "admin",
  });
  rows.push(["admin", ADMIN_USERNAME, adminPassword, "admin"]);

  const outputDir = resolve(process.cwd(), "instructor");
  mkdirSync(outputDir, { recursive: true });
  const csvPath = resolve(outputDir, "student-accounts.csv");
  writeFileSync(
    csvPath,
    `${rows.map((row) => row.join(",")).join("\n")}\n`,
    "utf8",
  );

  console.log("Provisioned 30 student accounts and 1 admin account.");
  console.log("Wrote instructor/student-accounts.csv for private instructor use.");
}

if (!url || !secretKey || !admin) {
  console.error("Missing Supabase URL or secret key in the local environment.");
  process.exitCode = 1;
} else {
  await main().catch((error) => {
    console.error(error.message || "Provisioning failed.");
    process.exitCode = 1;
  });
}
