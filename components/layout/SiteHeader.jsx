"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import { institute } from "@/lib/config/institute";

export default function SiteHeader({ session }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = session
    ? [{ href: "/products", label: "Products" }]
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
              <li className="session-item">
                <span data-testid="header-username">{session.username}</span>
                <LogoutButton />
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </header>
  );
}
