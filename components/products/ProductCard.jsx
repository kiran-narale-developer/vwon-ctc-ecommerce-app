import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/products/AddToCartButton";
import {
  availabilityLabel,
  formatInr,
} from "@/lib/products/catalogue";

export default function ProductCard({ product }) {
  const outOfStock = product.availability === "out_of_stock";
  const detailHref = `/products/${product.slug}`;

  return (
    <article className="product-card" data-testid={`product-card-${product.sku}`}>
      <Link href={detailHref} className="product-card-link" data-testid={`product-link-${product.sku}`}>
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={640}
          height={480}
          unoptimized
          className="product-card-image"
        />
        <h2>{product.name}</h2>
      </Link>
      <p>{product.description}</p>
      <p className="product-price" data-testid={`product-price-${product.sku}`}>
        {formatInr(product.pricePaise)}
      </p>
      <p
        className={`product-stock is-${product.availability}`}
        data-testid={`product-stock-${product.sku}`}
      >
        {availabilityLabel(product.availability)}
      </p>
      {outOfStock ? (
        <p className="product-feedback is-error" data-testid={`cart-feedback-${product.sku}`}>
          This product is out of stock.
        </p>
      ) : null}
      <AddToCartButton
        productId={product.id}
        sku={product.sku}
        disabled={outOfStock}
      />
    </article>
  );
}
