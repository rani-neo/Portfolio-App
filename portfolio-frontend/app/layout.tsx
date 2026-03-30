// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/navbar";
import AuthSessionProvider from "@/components/auth-session-provider";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "PortfoliApp",
  description: "Create and share multi-role developer portfolios.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">
        <AuthSessionProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Toaster />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
