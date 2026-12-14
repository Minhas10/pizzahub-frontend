// Better Auth route handler (Next.js server runtime — NOT browser code).
// All other application APIs remain on the Express server; Express verifies
// JWTs issued here against <client-origin>/api/auth/jwks.
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/app/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
