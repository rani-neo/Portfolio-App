import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { serverApi } from "@/lib/server-api";

type Status = {
  isPublished: boolean;
  _count: { skills: number; projects: number };
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const status = session?.user?.id ? await serverApi<Status>("publish").catch(() => null) : null;
  return <div className="space-y-6">
    <h1 className="text-2xl font-semibold">Welcome, {session?.user?.name ?? "there"}</h1>
    {session?.user?.id && !status && <p role="alert">Could not load your portfolio summary.</p>}
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        ["Projects", status?._count.projects, "/dashboard/projects"],
        ["Skills", status?._count.skills, "/dashboard/skills"],
        ["Public portfolio", status && (status.isPublished ? "Published" : "Draft"), "/dashboard/publish"],
      ].map(([title, value, href]) => (
        <Link key={String(href)} href={String(href)} className="rounded-xl border bg-card p-5 hover:bg-accent">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-xl font-semibold">{value ?? "—"}</p>
        </Link>
      ))}
    </div>
  </div>;
}
