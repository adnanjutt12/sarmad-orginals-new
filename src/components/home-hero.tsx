import Link from "next/link";
import { BadgeCheck, Leaf, Truck } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-forest text-cream">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1800&q=70)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-forest/70 via-forest/85 to-forest" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
          {BRAND.name}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
          {BRAND.heroLine}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-cream/85">{BRAND.tagline}</p>
        <p className="mt-2 text-sm uppercase tracking-[0.22em] text-gold">
          {BRAND.subTagline}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#shop"
            className="inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-forest hover:bg-amber"
          >
            Shop Now
          </Link>
          <Link
            href="/track-order"
            className="inline-flex items-center justify-center rounded-full border border-cream/30 px-6 py-3 text-sm font-semibold text-cream hover:bg-white/10"
          >
            Track an Order
          </Link>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Leaf, label: "100% Natural" },
            { icon: BadgeCheck, label: "Pure & Lab-Tested" },
            { icon: Truck, label: "Cash on Delivery All Over Pakistan" },
          ].map((badge) => (
            <div
              key={badge.label}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              <badge.icon className="h-5 w-5 text-gold" />
              <span className="text-sm font-medium">{badge.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
