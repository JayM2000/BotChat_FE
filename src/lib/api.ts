import { notifyAuthInvalidated } from "./auth-events";

/**
 * Shared fetch wrapper for calling our Express backend API.
 * Automatically attaches JSON headers, Clerk Bearer JWT, and triggers instant
 * client sign-out if the backend responds with 401 (expired or revoked session).
 */
export async function apiFetch<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  // Base URL of the Express server (from frontend/.env.local).
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Attach the short-lived Clerk JWT so Express can verify who is calling.
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  // Send the HTTP request to Express.
  const res = await fetch(`${base}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  // Handle errors cleanly and sign out right away if the server returns 401.
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    const message = errBody.error ?? `Request failed with HTTP ${res.status}`;
    if (res.status === 401) {
      notifyAuthInvalidated(message);
    }
    throw new Error(message);
  }

  // Parse and return typed JSON response.
  return (await res.json()) as T;
}
