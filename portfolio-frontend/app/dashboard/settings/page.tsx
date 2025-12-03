import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function DashboardSettingsPage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email ?? "";
  const name = session?.user?.name ?? "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage the basic details for your account and portfolio profile.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border bg-white p-5 text-sm shadow-sm">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Name
          </p>
          <p className="mt-1 text-sm text-slate-800">
            {name || "Not available from provider"}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-500">
            Email
          </p>
          <p className="mt-1 text-sm text-slate-800">
            {email || "Not available from provider"}
          </p>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Since you are signing in with Google via NextAuth, password changes
          are managed through your Google account.
        </p>
      </div>
    </div>
  );
}
