import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Better Auth now runs in this repo's Next.js route handler
// (src/app/api/auth/[...all]/route.js) — same-origin by default
// ("/api/auth"), so no baseURL is needed. NEXT_PUBLIC_SERVER_URL still
// points at the Express server for all non-auth business APIs (lib/api.js).
export const authClient = createAuthClient({
  fetchOptions: { credentials: "include" },
  plugins: [jwtClient()],
});
