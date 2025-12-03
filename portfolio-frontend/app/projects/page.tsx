// app/projects/page.tsx
export default async function ProjectsPage() {
  // Later: fetch from backend
  // const projects = await fetchProjectsFromApi();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">
        Explore portfolios
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Soon this page will list public portfolios created by users of PortfoliApp.
      </p>

      <div className="mt-6 rounded-2xl border bg-white p-6 text-sm text-slate-500">
        <p>
          For now you can focus on building the dashboard and project/skill
          management UI. Later, you’ll fetch published portfolios from your
          backend and render them here as cards.
        </p>
      </div>
    </main>
  );
}
