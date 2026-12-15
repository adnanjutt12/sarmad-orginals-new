"use client";

import { Toaster } from "sonner";
import { CartProvider } from "@/context/cart-context";
import { CartDrawer } from "@/components/cart-drawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {children}
      <CartDrawer />
      <Toaster
        richColors
        position="top-center"
        toastOptions={{
          className: "font-sans",
        }}
      />
    </CartProvider>
  );
}
