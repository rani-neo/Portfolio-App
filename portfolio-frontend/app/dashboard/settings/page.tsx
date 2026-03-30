import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardSettingsPage() {
  const session = await getServerSession(authOptions);

  const email = session?.user?.email ?? "";
  const name = session?.user?.name ?? "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your portfolio settings
        </p>
      </div>

      <div className="rounded-2xl border bg-white p-6">
        <p className="text-sm text-slate-700">Name: {name || "N/A"}</p>
        <p className="text-sm text-slate-700">Email: {email || "N/A"}</p>
      </div>
    </div>
  );
}