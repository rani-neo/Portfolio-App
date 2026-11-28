import Image from "next/image";
import { notFound } from "next/navigation";
import { backendUrl } from "@/lib/backend";
import ContactForm from "./contact-form";

type Portfolio = {
  name: string; headline: string | null; bio: string | null; role: string;
  location: string | null; avatarUrl: string | null; socials: { platform: string; url: string }[];
  skills: { name: string; category: string; level: string }[];
  projects: { id: string; title: string; techStack: string; roleInProject: string | null; outcomeSummary: string | null; problem: string | null; approach: string | null; artifactsText: string | null }[];
  companies: { id: string; name: string; roleTitle: string | null; industry: string | null }[];
  clients: { id: string; name: string; industry: string | null }[];
  certifications: { id: string; name: string; issuer: string; verificationUrl: string | null }[];
  kpis: { id: string; name: string; targetValue: number; currentValue: number | null; unit: string; status: string }[];
  showContactForm: boolean;
};

function externalUrl(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol)) return url.href;
  } catch {
    return undefined;
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-4 border-t pt-8"><h2 className="text-2xl font-semibold">{title}</h2>{children}</section>;
}

export default async function PublicPortfolioPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(username)) notFound();
  const response = await fetch(`${backendUrl}/api/public/${username}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error("Could not load this portfolio");
  const portfolio: Portfolio = await response.json();

  const avatar = externalUrl(portfolio.avatarUrl);

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-6 py-16">
      <header className="space-y-4">
        {avatar && <Image src={avatar} alt="" width={96} height={96} unoptimized className="size-24 rounded-full object-cover" />}
        <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">{portfolio.role.replaceAll("_", " ")}</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{portfolio.name}</h1>
        {portfolio.headline && <p className="text-xl">{portfolio.headline}</p>}
        {portfolio.location && <p className="text-muted-foreground">{portfolio.location}</p>}
        {portfolio.bio && <p className="max-w-2xl whitespace-pre-wrap leading-relaxed">{portfolio.bio}</p>}
        <div className="flex flex-wrap gap-4">
          {portfolio.socials.map(({ platform, url }, index) => {
            const href = externalUrl(url);
            return href && <a key={`${platform}-${index}`} href={href} className="underline underline-offset-4">{platform}</a>;
          })}
        </div>
      </header>
      {!!portfolio.projects.length && <Section title="Projects">
        <div className="grid gap-4 sm:grid-cols-2">
          {portfolio.projects.map(project => <article key={project.id} className="space-y-2 rounded-xl border p-5">
            <h3 className="text-xl font-semibold">{project.title}</h3>
            {project.roleInProject && <p>{project.roleInProject}</p>}
            <p className="text-muted-foreground">{project.techStack}</p>
            {[project.problem, project.approach, project.outcomeSummary].map((detail, index) => detail && <p className="whitespace-pre-wrap" key={index}>{detail}</p>)}
            {project.artifactsText && <ul className="space-y-1">
              {[...new Set(project.artifactsText.split(/\r?\n/).map(line => externalUrl(line.trim())).filter(Boolean))].map(href => (
                <li key={href}><a className="break-all underline" href={href}>{href}</a></li>
              ))}
            </ul>}
          </article>)}
        </div>
      </Section>}
      {!!portfolio.skills.length && <Section title="Skills">
        <ul className="grid gap-3 sm:grid-cols-2">{portfolio.skills.map(skill => <li key={skill.name} className="rounded-lg border p-4">
          <strong>{skill.name}</strong><p className="text-muted-foreground">{skill.category} · {skill.level.toLowerCase()}</p>
        </li>)}</ul>
      </Section>}
      {!!portfolio.companies.length && <Section title="Experience">
        {portfolio.companies.map(company => <p key={company.id}><strong>{company.name}</strong>{company.roleTitle && ` · ${company.roleTitle}`}{company.industry && ` · ${company.industry}`}</p>)}
      </Section>}
      {!!portfolio.clients.length && <Section title="Clients">
        {portfolio.clients.map(client => <p key={client.id}><strong>{client.name}</strong>{client.industry && ` · ${client.industry}`}</p>)}
      </Section>}
      {!!portfolio.certifications.length && <Section title="Certifications">
        {portfolio.certifications.map(cert => {
          const href = externalUrl(cert.verificationUrl);
          return <p key={cert.id}>{href ? <a className="underline" href={href}>{cert.name}</a> : <strong>{cert.name}</strong>} · {cert.issuer}</p>;
        })}
      </Section>}
      {!!portfolio.kpis.length && <Section title="Results">
        {portfolio.kpis.map(kpi => <p key={kpi.id}><strong>{kpi.name}</strong> · {kpi.status.toLowerCase().replaceAll("_", " ")} · Target {kpi.targetValue} {kpi.unit.toLowerCase()}{kpi.currentValue != null && ` · Current ${kpi.currentValue}`}</p>)}
      </Section>}
      {portfolio.showContactForm && <Section title="Contact"><ContactForm slug={username} /></Section>}
    </main>
  );
}
