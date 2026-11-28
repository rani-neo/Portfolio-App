import { backendUrl } from "@/lib/backend";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return Response.json({ message: "Portfolio not found" }, { status: 404 });
  try {
    const response = await fetch(`${backendUrl}/api/public/${slug}/contact`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: await request.text(),
    });
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json({ message: "Contact service unavailable" }, { status: 502 });
  }
}
