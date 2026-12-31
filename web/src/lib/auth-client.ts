import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

const resolvedBaseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : (
        process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000"
      ).replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL: resolvedBaseURL,
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, useSession, signOut } = authClient;

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    return {};
  }
  return {
    Authorization: `Bearer ${data.token}`,
  };
}
