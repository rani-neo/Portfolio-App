// app/dashboard/layout.tsx
import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
// you can keep relative import or change to "@/components/dashboard/sidebar" now that baseUrl is set
import DashboardSidebar from "../../components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Protect all /dashboard pages
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex max-w-6xl gap-6 px-4 py-8">
      <DashboardSidebar />
      <main className="flex-1 rounded-2xl border bg-white p-5 shadow-sm">
        {children}
      </main>
    </div>
  );
}
