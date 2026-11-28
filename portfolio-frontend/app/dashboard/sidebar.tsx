"use client";


import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/profile", label: "Profile" },
  { href: "/dashboard/skills", label: "Skills" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/companies", label: "Experience" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/certifications", label: "Certifications" },
  { href: "/dashboard/kpis", label: "KPIs" },
  { href: "/dashboard/publish", label: "Publish" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="rounded-2xl border bg-white p-3">
      <div className="px-2 pb-3 text-sm font-semibold text-slate-700">
        Dashboard
      </div>

      <nav className="space-y-1">
        {links.map((l) => {
          const active = pathname === l.href || (l.href !== "/dashboard" && pathname.startsWith(l.href + "/"));
          return (
            <Link
              key={l.href}
              href={l.href}
              className={[
                "block rounded-xl px-3 py-2 text-sm",
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100",
              ].join(" ")}
            >
              {l.label}
            </Link>
          );
        })}
        <button type="button" className="rounded-xl px-3 py-2 text-sm hover:bg-slate-100" onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</button>
      </nav>
    </div>
  );
}
