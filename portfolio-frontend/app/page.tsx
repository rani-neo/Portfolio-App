import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) redirect("/dashboard");
  return <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-8 px-6 py-16">
    <p className="font-medium text-muted-foreground">PortfolioApp</p>
    <h1 className="max-w-3xl text-5xl font-semibold tracking-tight sm:text-7xl">A portfolio built around your work.</h1>
    <p className="max-w-lg text-lg text-muted-foreground">Bring together your projects, skills and measurable results. Share them from a single public link when you’re ready.</p>
    <div className="flex flex-wrap gap-3">
      <Button asChild><Link href="/register">Create an account</Link></Button>
      <Button asChild variant="outline"><Link href="/login">Sign in</Link></Button>
    </div>
  </main>;
}
