"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function CartLink({ onNavigate, initialItemCount = 0 }) {
  const [itemCount, setItemCount] = useState(initialItemCount);

  useEffect(() => {
    let cancelled = false;

    async function loadCount() {
      try {
        const response = await fetch("/api/v1/cart");
        if (!response.ok) {
          return;
        }

        const payload = await response.json();
        if (!cancelled) {
          setItemCount(payload?.data?.itemCount || 0);
        }
      } catch {
        if (!cancelled) {
          setItemCount(0);
        }
      }
    }

    loadCount();
    window.addEventListener("cart-updated", loadCount);
    return () => {
      cancelled = true;
      window.removeEventListener("cart-updated", loadCount);
    };
  }, []);

  return (
    <Link
      href="/cart"
      className="cart-link"
      data-testid="nav-cart"
      onClick={onNavigate}
    >
      <span className="cart-link-label">Cart</span>
      <span className="cart-count" data-testid="cart-count">
        {itemCount}
      </span>
    </Link>
  );
}
