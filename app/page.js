import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";

async function HomeRedirect() {
  const profile = await getSessionProfile();
  redirect(profile ? "/products" : "/login");
}

export default function HomePage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <HomeRedirect />
    </Suspense>
  );
}
