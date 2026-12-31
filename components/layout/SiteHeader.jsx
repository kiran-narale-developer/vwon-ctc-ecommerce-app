"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { institute } from "@/lib/config/institute";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/login", label: "Login" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand-link" href="/" data-testid="brand-home-link">
          <Image
            src="/images/vwon-ctc-mark.svg"
            alt=""
            width={40}
            height={40}
            unoptimized
            className="brand-mark"
          />
          <span className="brand-text">
            <span className="brand-name">{institute.appName}</span>
            <span className="brand-subtitle">{institute.shortName}</span>
          </span>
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
          </ul>
        </nav>
      </div>
    </header>
  );
}
