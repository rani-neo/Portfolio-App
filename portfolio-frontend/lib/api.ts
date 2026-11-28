// lib/api.ts

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T | null> {
  const url = `${API_BASE_URL}${path}`;

  const res = await fetch(url, {
    // default headers (you can add auth token here later)
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    // Try to read error message from backend
    let message = `Request failed with status ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
      if (data?.message) message = data.message;
    } catch {
      // ignore JSON parse errors, keep default message
    }
    throw new Error(message);
  }

  // 204 No Content case
  if (res.status === 204) return null;

  // assume JSON on success
  return res.json();
}
