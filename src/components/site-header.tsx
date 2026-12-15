"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/lib/constants";
import { useCart } from "@/context/cart-context";

const NAV = [
  { href: "/#shop", label: "Shop" },
  { href: "/#benefits", label: "Benefits" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/track-order", label: "Track Order" },
];

export function SiteHeader() {
  const { itemCount, openCart } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[4.25rem] sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm font-semibold text-gold">
            SO
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold tracking-tight text-forest sm:text-xl">
              {BRAND.shortName}
            </span>
            <span className="hidden text-[11px] uppercase tracking-[0.18em] text-forest/60 sm:block">
              {BRAND.subTagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-forest/80 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition hover:text-forest"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin ? (
            <Link
              href="/"
              className="hidden text-sm font-medium text-forest/70 sm:inline"
            >
              View store
            </Link>
          ) : null}
          <button
            type="button"
            onClick={openCart}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 bg-white text-forest transition hover:border-gold hover:text-forest-deep ${
              isAdmin ? "hidden" : ""
            }`}
            aria-label="Open cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber px-1 text-[11px] font-semibold text-forest">
                {itemCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 bg-white md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-forest/10 bg-cream px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2 hover:bg-cream-dark"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
