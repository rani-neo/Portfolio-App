// components/dashboard/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/skills", label: "Skills" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-52 flex-shrink-0 flex-col gap-2 rounded-2xl border bg-white p-4 text-sm shadow-sm md:flex">
      <p className="mb-2 text-xs font-semibold text-slate-500">
        Your portfolio
      </p>
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              "rounded-lg px-3 py-2 transition " +
              (active
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-700 hover:bg-slate-100")
            }
          >
            {link.label}
          </Link>
        );
      })}
    </aside>
  );
}
