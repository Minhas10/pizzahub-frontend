import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Better Auth now lives on the Express server (see server /api/auth/*).
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000",
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});
