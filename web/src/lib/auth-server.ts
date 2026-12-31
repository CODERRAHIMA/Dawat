// src/lib/auth-server.ts
import { headers } from "next/headers";

export async function getServerAuthHeaders(): Promise<Record<string, string>> {
  const reqHeaders = await headers();
  const baseUrl =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    "http://localhost:3000";

  const res = await fetch(`${baseUrl}/api/auth/token`, {
    headers: {
      cookie: reqHeaders.get("cookie") ?? "",
    },
    cache: "no-store",
  });

  if (!res.ok) return {};
  const data = (await res.json().catch(() => null)) as { token?: string } | null;
  if (!data?.token) return {};

  return {
    Authorization: `Bearer ${data.token}`,
  };
}