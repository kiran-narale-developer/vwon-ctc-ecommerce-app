import { Suspense } from "react";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import ProductCard from "@/components/products/ProductCard";
import { getSessionProfile } from "@/lib/auth/session";
import { listActiveProducts } from "@/lib/products/queries";

export const metadata = {
  title: "Products | Vwon CTC E-commerce App",
};

async function ProductsContent() {
  const profile = await getSessionProfile();
  if (!profile) {
    redirect("/login");
  }

  const products = await listActiveProducts();

  return (
    <>
      <BackNavigationGuard />
      <h1>Products</h1>
      <p data-testid="signed-in-username">Signed in as {profile.username}</p>
      <p data-testid="product-count">{products.length} products</p>
      <div className="product-grid" data-testid="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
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
