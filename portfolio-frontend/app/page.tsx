// app/page.tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      {/* Hero */}
      <section className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            New • Multi-role portfolio builder
          </span>

          <h1 className="mt-4 text-3xl md:text-4xl font-bold tracking-tight">
            Build and share{" "}
            <span className="text-emerald-600">developer portfolios</span>{" "}
            for any role in minutes.
          </h1>

          <p className="mt-4 text-sm md:text-base text-slate-600">
            PortfoliApp lets users create a profile with multiple roles
            like Full Stack Developer, AWS DevOps Engineer, Data Analyst,
            Business Analyst, and Project Manager. Each project is linked
            to skills so recruiters can clearly see what they can do.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Create a portfolio
            </Link>
            <Link
              href="/projects"
              className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Explore portfolios
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
              ✅ Multi-role profiles
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
              ✅ Project & skill linking
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
              ✅ Shareable public URL
            </span>
          </div>
        </div>

        {/* Simple visual preview */}
        <div className="hidden md:block">
          <div className="rounded-2xl border bg-white p-4 shadow-md">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Sample portfolio</p>
                <p className="text-xs text-slate-500">
                  Example of what users can create
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Full Stack · DevOps
              </span>
            </div>

            <div className="space-y-3">
              <div className="h-16 w-full rounded-xl bg-slate-100" />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-20 rounded-xl bg-slate-100" />
                <div className="h-20 rounded-xl bg-slate-100" />
                <div className="h-20 rounded-xl bg-slate-100" />
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                  React
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                  TypeScript
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                  Node.js
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                  PostgreSQL
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mt-16 grid gap-6 md:grid-cols-3">
        <FeatureCard
          title="Multiple roles per user"
          desc="Users can present themselves as Full Stack, DevOps, Data Analyst, BA or PM in a single profile."
        />
        <FeatureCard
          title="Projects linked to skills"
          desc="Each project lists the exact skills and technologies used, giving recruiters instant clarity."
        />
        <FeatureCard
          title="Shareable profile link"
          desc="Every portfolio has a public URL that users can attach to resumes and online profiles."
        />
      </section>
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <article className="rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-2 text-xs text-slate-600">{desc}</p>
    </article>
  );
}
