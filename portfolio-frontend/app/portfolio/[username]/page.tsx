import { notFound } from "next/navigation";

export default function PublicPortfolioPage({
  params,
}: {
  params: { username: string };
}) {
  // Public page should be server-rendered; for demo we can't read localStorage here.
  // In real app, fetch from backend using params.username.
  // For now: show a placeholder public portfolio page.
  // When "Unpublish", backend would return 404.

  const published = true; // demo
  if (!published) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold">Public Portfolio: {params.username}</h1>
      <p className="mt-2 text-slate-600">
        This is the public portfolio page. Next step: load published profile/skills/projects from backend.
      </p>
    </main>
  );
}
