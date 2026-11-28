import { redirect } from "next/navigation";
import Link from "next/link";
import { PortfolioApiError, serverApi } from "@/lib/server-api";

interface Project {
  id: string;
  title: string;
  outcomeSummary?: string | null;
  roleInProject?: string | null;
  techStack?: string | null;
}

export default async function DashboardProjectsPage() {
  let projects: Project[] = [];

  let failed = false;
  try {
    projects = await serverApi<Project[]>("projects");
  } catch (e) {
    if (e instanceof PortfolioApiError && e.status === 401) redirect("/login");
    failed = true;
  }

  const hasProjects = projects.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Your projects</h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit and manage the projects that appear on your public portfolio.
          </p>
        </div>

        <Link
          href="/dashboard/projects/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          + Add project
        </Link>
      </div>

      {failed && <p role="alert">Could not load your projects. Reload the page to try again.</p>}

      {!failed && !hasProjects && (
        <div className="rounded-2xl border border-dashed bg-slate-50 p-6 text-sm text-slate-600">
          <p className="mb-1 font-semibold">No projects yet</p>
          <p className="mb-3">Start by adding your first project.</p>
          <Link
            href="/dashboard/projects/new"
            className="text-emerald-700 underline"
          >
            Add a project
          </Link>
        </div>
      )}

      {hasProjects && (
        <div className="space-y-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl border bg-white p-4 shadow-sm"
            >
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">{project.title}</h2>

                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {project.outcomeSummary || "No summary added yet."}
                </p>

                <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                  {project.roleInProject || "No role specified"}
                </p>

                {project.techStack && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {project.techStack
                      .split(",")
                      .map((tech) => tech.trim())
                      .filter(Boolean)
                      .map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]"
                        >
                          {tech}
                        </span>
                      ))}
                  </div>
                )}

                <div className="mt-3">
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="text-xs text-blue-600 underline"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}