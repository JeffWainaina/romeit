"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminApi } from "@/lib/adminApi";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/stock", label: "Stock intake" },
  { href: "/admin/catalog", label: "Catalog & variants" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [state, setState] = useState("checking"); // checking | ok

  useEffect(() => {
    if (isLogin) {
      setState("ok");
      return;
    }
    adminApi
      .me()
      .then(() => setState("ok"))
      .catch(() => router.replace("/admin/login"));
  }, [pathname, isLogin, router]);

  if (isLogin) return <div>{children}</div>;

  if (state === "checking") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-ink-soft">
        Checking session…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-clay">
            RomeIT Admin
          </p>
          <h1 className="font-serif text-3xl">Warehouse control</h1>
        </div>
        <button
          onClick={async () => {
            await adminApi.logout().catch(() => {});
            router.replace("/admin/login");
          }}
          className="rounded-full border border-ink/15 px-5 py-2 text-sm font-semibold hover:bg-cream-dark"
        >
          Log out
        </button>
      </div>

      <div className="mt-6 flex gap-2">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              pathname === n.href
                ? "bg-ink text-cream"
                : "bg-white ring-1 ring-ink/10 hover:bg-cream-dark"
            }`}
          >
            {n.label}
          </Link>
        ))}
      </div>

      <div className="mt-8">{children}</div>
    </div>
  );
}
