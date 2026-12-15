import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminSignOut } from "@/components/admin/sign-out";

async function AdminGate({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        Configure Supabase in <code>.env.local</code> to use the admin
        dashboard.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) {
    redirect("/admin/login");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id")
    .maybeSingle();

  if (!adminRow) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Access denied</h1>
        <p className="mt-3 text-sm text-forest/70">
          This account is signed in but is not listed in{" "}
          <code>admin_users</code>. Insert your Auth user UUID into that table
          after running <code>supabase/schema.sql</code>.
        </p>
        <AdminSignOut className="mt-6 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream" />
      </div>
    );
  }

  return (
    <div className="border-t border-forest/10 bg-cream-dark/40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <nav className="flex gap-2 text-sm font-medium">
          <Link
            href="/admin/orders"
            className="rounded-full bg-white px-4 py-2 ring-1 ring-forest/10"
          >
            Orders
          </Link>
          <Link
            href="/admin/products"
            className="rounded-full bg-white px-4 py-2 ring-1 ring-forest/10"
          >
            Products
          </Link>
        </nav>
        <AdminSignOut />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">{children}</div>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-16 text-center text-forest/60">
          Checking admin access…
        </div>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
