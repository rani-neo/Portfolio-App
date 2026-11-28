import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Sidebar from "./sidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <aside>
          <Sidebar />
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
