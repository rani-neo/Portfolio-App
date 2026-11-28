import { notFound, redirect } from "next/navigation";
import ProjectEditor from "./project-editor";
import { PortfolioApiError, serverApi } from "@/lib/server-api";
import Link from "next/link";

interface Project {
  id: string;
  title: string;
  outcomeSummary?: string | null;
  roleInProject?: string | null;
  techStack: string | null;
  isHighlighted: boolean;
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let project: Project | null = null;

  try {
    project = await serverApi<Project>(`projects/${id}`);
  } catch (e) {
    if (e instanceof PortfolioApiError && e.status === 401) redirect("/login");
    if (e instanceof PortfolioApiError && e.status === 404) notFound();
    return <p role="alert">Could not load this project. Reload the page to try again.</p>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{project.title}</h1>

        <Link
          href="/dashboard/projects"
          className="text-sm text-blue-600 underline"
        >
          ← Back
        </Link>
      </div>

      <div className="space-y-3">
        <p>
          <strong>Role:</strong> {project.roleInProject || "Not specified"}
        </p>

        <p>
          <strong>Summary:</strong> {project.outcomeSummary || "No summary"}
        </p>

        <div>
          <strong>Tech Stack:</strong>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.techStack
              ?.split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((tech) => (
                <span
                  key={tech}
                  className="rounded bg-slate-100 px-2 py-1 text-xs"
                >
                  {tech}
                </span>
              ))}
          </div>
        </div>
      </div>
      <ProjectEditor project={project} />
    </div>
  );
}