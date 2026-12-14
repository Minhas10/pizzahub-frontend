// SERVER-ONLY (imported only by src/app/lib/auth.js → the Next route handler).
// Single cached MongoClient (globalThis) so Next dev/serverless reuse never
// creates a client per request — same pattern as pizzahub-server/db.js.
// Never import this from a Client Component.
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set on the client server (Next) env");
const g = globalThis;
if (!g._pizzaNextMongoClient) g._pizzaNextMongoClient = new MongoClient(uri, { maxPoolSize: 10 });
export const mongoClient = g._pizzaNextMongoClient;
export const dbName = process.env.MONGODB_DB || "groupdb";
