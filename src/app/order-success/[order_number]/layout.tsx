import type { ReactNode } from "react";
import { Suspense } from "react";

export default function OrderSuccessLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-forest/70 sm:px-6">
          Loading order confirmation…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}