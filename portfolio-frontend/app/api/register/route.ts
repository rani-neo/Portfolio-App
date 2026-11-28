import { backendUrl } from "@/lib/backend";

export async function POST(request: Request) {
  try {
    const response = await fetch(`${backendUrl}/api/auth/register`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: await request.text(),
    });
    if (response.ok) return Response.json({ message: "Account created" }, { status: 201 });
    const { message } = await response.json();
    return Response.json({ message }, { status: response.status });
  } catch {
    return Response.json({ message: "Registration service unavailable" }, { status: 502 });
  }
}
