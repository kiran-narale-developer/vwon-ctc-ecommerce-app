"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import CartLink from "@/components/layout/CartLink";
import { institute } from "@/lib/config/institute";

export default function SiteHeader({ session, cartItemCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = session
    ? [
        { href: "/products", label: "Products" },
        { href: "/account/addresses", label: "Addresses" },
        { href: "/orders", label: "Orders" },
      ]
    : [{ href: "/login", label: "Login" }];

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          className="brand-link"
          href={session ? "/products" : "/login"}
          data-testid="brand-home-link"
        >
          <Image
            src="/images/vwon-ctc-mark.svg"
            alt=""
            width={40}
            height={40}
            unoptimized
            className="brand-mark"
          />
          <span className="brand-name">{institute.appName}</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          data-testid="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close menu" : "Open menu"}
        </button>

        <nav
          id="primary-navigation"
          className={menuOpen ? "site-nav is-open" : "site-nav"}
          aria-label="Primary"
        >
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {session ? (
              <li>
                <CartLink
                  initialItemCount={cartItemCount}
                  onNavigate={() => setMenuOpen(false)}
                />
              </li>
            ) : null}
            {session ? (
              <li className="session-item">
                <span className="user-avatar-wrap">
                  <span
                    className="user-avatar"
                    tabIndex={0}
                    data-testid="header-avatar"
                    aria-describedby="header-username"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <circle cx="12" cy="8" r="3.25" />
                      <path d="M5.5 18.25c.7-3.1 3.2-4.75 6.5-4.75s5.8 1.65 6.5 4.75" />
                    </svg>
                  </span>
                  <span
                    id="header-username"
                    className="user-avatar-tooltip"
                    role="tooltip"
                    data-testid="header-username"
                  >
                    {session.username}
                  </span>
                </span>
                <LogoutButton />
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </header>
  );
}
