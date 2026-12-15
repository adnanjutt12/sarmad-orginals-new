"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AdminSignOut({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className={
        className ??
        "rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream"
      }
      onClick={async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
