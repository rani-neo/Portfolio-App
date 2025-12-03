import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const name = session?.user?.name ?? "there";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {name} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, projects and skills to build a portfolio you can
          share with recruiters and clients.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Projects"
          value="0"
          hint="Add your first project to get started."
        />
        <SummaryCard
          title="Skills"
          value="0"
          hint="Show what you know with skill tags."
        />
        <SummaryCard
          title="Public profile"
          value="Not published"
          hint="You can publish once you’re ready."
        />
      </div>

      <div className="rounded-2xl border bg-slate-50 p-4 text-sm">
        <p className="font-semibold mb-1">Next steps</p>
        <ol className="list-decimal pl-5 space-y-1 text-slate-700">
          <li>Complete your profile information.</li>
          <li>Add 2–3 showcase projects and link skills.</li>
          <li>Preview and share your public portfolio link.</li>
        </ol>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string;
  hint: string;
}) {
  return (
    <article className="rounded-2xl border bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </article>
  );
}
