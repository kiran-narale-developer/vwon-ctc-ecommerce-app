import { Suspense } from "react";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";
import { getSessionProfile } from "@/lib/auth/session";
import { parseCatalogueQuery } from "@/lib/products/discovery";
import { listActiveProducts } from "@/lib/products/queries";

export const metadata = {
  title: "Products | Vwon CTC E-commerce App",
};

async function ProductsContent({ searchParams }) {
  const profile = await getSessionProfile();
  if (!profile) {
    redirect("/login");
  }

  const rawParams = await searchParams;
  const query = parseCatalogueQuery({
    q: typeof rawParams?.q === "string" ? rawParams.q : "",
    category: typeof rawParams?.category === "string" ? rawParams.category : "",
    sort: typeof rawParams?.sort === "string" ? rawParams.sort : "",
  });
  const products = await listActiveProducts(query);

  return (
    <>
      <BackNavigationGuard />
      <h1>Products</h1>
      <p data-testid="signed-in-username">Signed in as {profile.username}</p>
      <ProductFilters
        key={`${query.q}|${query.category}|${query.sort}`}
        query={query}
      />
      <p data-testid="product-count">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>
      {products.length === 0 ? (
        <p className="product-no-results" data-testid="no-results">
          No products match your search.
        </p>
      ) : (
        <div className="product-grid" data-testid="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
