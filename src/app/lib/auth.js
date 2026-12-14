// SERVER-ONLY Better Auth configuration (moved from pizzahub-server/auth.js
// at the project owner's request, 2026-12-14). Imported only by
// src/app/api/auth/[...all]/route.js, which runs on the Next.js server —
// secrets below are never exposed to the browser (no NEXT_PUBLIC_).
// Business APIs still live on Express; it verifies JWTs issued here via JWKS.
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

// Mongo connection inlined (was lib/db.js): single cached MongoClient on
// globalThis so Next dev/serverless reuse never creates a client per request.
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) throw new Error("MONGODB_URI is not set on the client server (Next) env");
const g = globalThis;
if (!g._pizzaNextMongoClient) g._pizzaNextMongoClient = new MongoClient(mongoUri, { maxPoolSize: 10 });
const mongoClient = g._pizzaNextMongoClient;
const dbName = process.env.MONGODB_DB || "groupdb";

const db = mongoClient.db(dbName);
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";
const AUTH_URL = process.env.BETTER_AUTH_URL || CLIENT_URL;

export const auth = betterAuth({
  baseURL: AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  // Dev may run on 3000 or 3001 depending on occupancy; trust both locally.
  trustedOrigins: [...new Set([CLIENT_URL, AUTH_URL, "http://localhost:3000", "http://localhost:3001"])],
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: true },
      restaurantLocation: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: true },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
      stripeCustomerId: { type: "string", required: false, input: false },
      stripeSubscriptionId: { type: "string", required: false, input: false },
      cancelAtPeriodEnd: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never allow public admin registration; only customer/vendor.
          const role = ["customer", "vendor"].includes(user.role) ? user.role : "customer";
          return { data: { ...user, role, subscriptionPlan: "free", isBlocked: false } };
        },
      },
    },
  },
  plugins: [jwt(), nextCookies()],
});
