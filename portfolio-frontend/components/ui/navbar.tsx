// components/ui/navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Explore Portfolios" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <header className="border-b bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Logo / Brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white text-sm font-bold">
            P
          </div>
          <span className="font-semibold tracking-tight">PortfoliApp</span>
        </Link>

        {/* Links + Auth */}
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={
                  "transition hover:text-black " +
                  (pathname === link.href
                    ? "font-semibold text-black"
                    : "text-gray-600")
                }
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth section */}
          <div className="text-sm">
            {status === "loading" && (
              <button
                className="rounded-lg border border-slate-300 px-4 py-1.5 text-slate-500"
                disabled
              >
                Loading…
              </button>
            )}

            {status === "unauthenticated" && (
              <button
                onClick={() => signIn("google")}
                className="rounded-lg border border-slate-300 px-4 py-1.5 text-slate-800 hover:bg-slate-100"
              >
                Sign in
              </button>
            )}

            {status === "authenticated" && (
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-slate-600 md:inline">
                  Hi, {session.user?.name ?? "User"}
                </span>
                <Link
                  href="/dashboard"
                  className="hidden rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 md:inline"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut()}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
