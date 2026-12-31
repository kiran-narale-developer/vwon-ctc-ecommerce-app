import { Suspense } from "react";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import { getSessionProfile } from "@/lib/auth/session";

export const metadata = {
  title: "Products | Vwon CTC E-commerce App",
};

async function ProductsContent() {
  const profile = await getSessionProfile();
  if (!profile) {
    redirect("/login");
  }

  return (
    <>
      <BackNavigationGuard />
      <h1>Products</h1>
      <p data-testid="signed-in-username">Signed in as {profile.username}</p>
      <p>You are signed in to the Vwon CTC practice shop.</p>
    </>
  );
}

export default function ProductsPage() {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductsContent />
      </Suspense>
    </main>
  );
}
