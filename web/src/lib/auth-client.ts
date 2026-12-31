import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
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
