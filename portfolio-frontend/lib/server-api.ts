import { getToken } from "next-auth/jwt";
import { headers } from "next/headers";
import { NextRequest } from "next/server";
import { backendUrl } from "./backend";
import { authSecret } from "./auth";

export async function authenticatedRequest(path: string, options: RequestInit = {}) {
  const requestHeaders = Object.fromEntries(await headers());
  const request = new NextRequest(process.env.NEXTAUTH_URL ?? "http://localhost:3000", { headers: requestHeaders });
  const token = await getToken({ req: request, secret: authSecret });
  if (typeof token?.backendToken !== "string") {
    return Response.json({ message: "Sign in to continue" }, { status: 401 });
  }
  return fetch(`${backendUrl}/api/${path}`, {
    ...options, cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.backendToken}` },
  });
}

export class PortfolioApiError extends Error {
  constructor(public status: number) {
    super(`Portfolio request failed (${status})`);
  }
}

export async function serverApi<T>(path: string): Promise<T> {
  const response = await authenticatedRequest(path);
  if (!response.ok) throw new PortfolioApiError(response.status);
  return response.json();
}
