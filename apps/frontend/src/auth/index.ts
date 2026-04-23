import { createAuthClient } from "better-auth/react";
import {
  twoFactorClient,
  usernameClient,
  emailOTPClient,
  adminClient,
  organizationClient,
} from "better-auth/client/plugins";
import { ac, roles } from "@repo/auth";
import { ENV } from "@/env";

export const authClient = createAuthClient({
  baseURL: ENV.VITE_BACKEND_URL,
  plugins: [
    twoFactorClient(),
    usernameClient(),
    emailOTPClient(),
    adminClient({ ac, roles }),
    organizationClient(),
  ],
});

export const { useSession, signIn, signOut, signUp } = authClient;
