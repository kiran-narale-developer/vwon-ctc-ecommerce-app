import Link from "next/link";
import { catalogueCategories, SORT_OPTIONS } from "@/lib/products/discovery";

export default function ProductFilters({ query }) {
  const categories = catalogueCategories();

  return (
    <form className="product-filters" method="get" action="/products" data-testid="product-filters">
      <div className="product-filter-field">
        <label htmlFor="product-search">Search</label>
        <input
          id="product-search"
          name="q"
          type="search"
          defaultValue={query.q}
          placeholder="Search products"
          data-testid="product-search"
        />
      </div>

      <div className="product-filter-field">
        <label htmlFor="product-category">Category</label>
        <select
          id="product-category"
          name="category"
          defaultValue={query.category}
          data-testid="product-category"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="product-filter-field">
        <label htmlFor="product-sort">Sort</label>
        <select
          id="product-sort"
          name="sort"
          defaultValue={query.sort}
          data-testid="product-sort"
        >
          <option value="">Default order</option>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="product-filter-actions">
        <button type="submit" className="filter-apply-button" data-testid="apply-filters">
          Apply filters
        </button>
        <Link href="/products" className="filter-clear-link" data-testid="clear-filters">
          Clear filters
        </Link>
      </div>
    </form>
  );
}
