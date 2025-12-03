import Link from "next/link";
import { api } from "@/lib/api";

interface Project {
  id: string;
  title: string;
  description: string;
  role: string;
  techStack?: string[];
}

export default async function DashboardProjectsPage() {
  let projects: Project[] = [];

  try {
    // Assumes backend has GET /projects that returns an array
    projects = await api("/projects");
  } catch (e) {
    // If backend not ready yet, we just show empty state
    console.error("Failed to load projects:", e);
  }

  const hasProjects = projects.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Your projects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit and manage the projects that appear on your public
            portfolio.
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          + Add project
        </Link>
      </div>

      {!hasProjects && (
        <div className="rounded-2xl border border-dashed bg-slate-50 p-6 text-sm text-slate-600">
          <p className="font-semibold mb-1">No projects yet</p>
          <p className="mb-3">
            Start by adding your first project. Highlight what you built, your
            role, and the technologies you used.
          </p>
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
              className="flex items-start justify-between gap-4 rounded-2xl border bg-white p-4 shadow-sm"
            >
              <div>
                <h2 className="text-sm font-semibold">{project.title}</h2>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {project.description}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
                  {project.role}
                </p>
                {project.techStack && project.techStack.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-end gap-2 text-xs">
                <Link
                  href={`/dashboard/projects/${project.id}`}
                  className="text-emerald-700 hover:underline"
                >
                  Edit
                </Link>
                <Link
                  href={`/projects/${project.id}`}
                  className="text-slate-500 hover:underline"
                >
                  View public
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
