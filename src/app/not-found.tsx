import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Page not found</h1>
      <p className="mt-3 text-forest/70">
        This page does not exist. Head back to the shop for honey, ghee, dry
        fruits, and attars.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream"
      >
        Back to shop
      </Link>
    </div>
  );
}
