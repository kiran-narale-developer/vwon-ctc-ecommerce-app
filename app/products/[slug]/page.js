import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import ProductPurchasePanel from "@/components/products/ProductPurchasePanel";
import { getSessionProfile } from "@/lib/auth/session";
import {
  availabilityLabel,
  formatInr,
} from "@/lib/products/catalogue";
import { getActiveProductBySlug } from "@/lib/products/queries";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);
  return {
    title: `${product?.name || "Product"} | Vwon CTC E-commerce App`,
  };
}

async function ProductDetailContent({ params }) {
  const profile = await getSessionProfile();
  if (!profile) {
    redirect("/login");
  }

  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <>
      <BackNavigationGuard />
      <p>
        <Link href="/products" data-testid="back-to-products">
          Back to products
        </Link>
      </p>
      <article className="product-detail" data-testid="product-detail">
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={640}
          height={480}
          unoptimized
          className="product-detail-image"
        />
        <div className="product-detail-copy">
          <h1>{product.name}</h1>
          <p data-testid="product-sku">SKU: {product.sku}</p>
          <p data-testid="product-full-description">{product.fullDescription}</p>
          <p className="product-price" data-testid="product-detail-price">
            {formatInr(product.pricePaise)}
          </p>
          <p
            className={`product-stock is-${product.availability}`}
            data-testid="product-detail-stock"
          >
            {availabilityLabel(product.availability)} ({product.stockQuantity} available)
          </p>
          <ProductPurchasePanel product={product} />
        </div>
      </article>
    </>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductDetailContent params={params} />
      </Suspense>
    </main>
  );
}
