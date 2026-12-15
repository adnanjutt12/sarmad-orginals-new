import Link from "next/link";
import { BRAND } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-forest/10 bg-forest text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl">{BRAND.name}</p>
          <p className="mt-2 text-sm text-cream/75">{BRAND.tagline}</p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-gold">
            {BRAND.subTagline}
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-cream/80">
            <li>
              <Link href="/#shop" className="hover:text-white">
                All products
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white">
                Track your order
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white">
                Checkout (COD)
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">Promise</p>
          <p className="mt-3 text-sm leading-6 text-cream/80">
            100% natural, cash on delivery across Pakistan. Pay in cash when
            your parcel arrives — no cards required.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-cream/60">
        © 2026 {BRAND.name}. All rights reserved.
      </div>
    </footer>
  );
}
