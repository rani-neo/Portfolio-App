import { authenticatedRequest } from "@/lib/server-api";

type Context = { params: Promise<{ path: string[] }> };
const resources = new Set(["profile", "projects", "skills", "publish", "companies", "clients", "certifications", "kpis", "settings", "messages", "project-artifacts", "social-links"]);

async function proxy(request: Request, { params }: Context) {
  const { path } = await params;
  if (!resources.has(path[0]) || path.length > 2 || path.some(segment => !/^[a-zA-Z0-9_-]+$/.test(segment))) {
    return Response.json({ message: "Not found" }, { status: 404 });
  }
  try {
    const response = await authenticatedRequest(path.join("/"), {
      method: request.method,
      body: ["GET", "DELETE"].includes(request.method) ? undefined : await request.text(),
    });
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ message: "Portfolio API unavailable" }, { status: 502 });
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
