import { ENV } from "@/env";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${ENV.VITE_BACKEND_URL}${path}`;

  const res = await fetch(url, {
    credentials: "include",
    ...options,
  });

  const data = (await res.json()) as { error?: string; message?: string };

  if (!res.ok) {
    const message = data?.error ?? data?.message ?? `Request failed with status ${res.status}`;

    throw new Error(message);
  }

  return data as T;
}
