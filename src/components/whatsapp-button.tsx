"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { BRAND, getWhatsAppNumber } from "@/lib/constants";

export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const number = getWhatsAppNumber();
  const text = encodeURIComponent(
    `Assalamualaikum, I want to order from ${BRAND.name}.`,
  );

  return (
    <a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:scale-[1.03]"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">Order on WhatsApp</span>
    </a>
  );
}
