import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL  as string);
const db = client.db("Blood_Donation");

const trimTrailingSlash = (value: string) => value.trim().replace(/\/+$/, "");

const authBaseUrl = trimTrailingSlash(
  process.env.BETTER_AUTH_URL || "http://localhost:3000",
);

const envTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map(trimTrailingSlash)
  .filter(Boolean);

const vercelDeploymentOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((host): host is string => Boolean(host?.trim()))
  .map((host) =>
    `https://${trimTrailingSlash(host).replace(/^https?:\/\//i, "")}`,
  );

const trustedOrigins = Array.from(
  new Set([
    authBaseUrl,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    // Stable production aliases
    "https://blood-donation-zeta-ten.vercel.app",
    "https://blood-donation-sobojpaulme-8100.vercel.app",
    // Per-deployment and preview URLs for this Vercel project
    "https://blood-donation-*-sobojpaulme-8100.vercel.app",
    ...vercelDeploymentOrigins,
    ...envTrustedOrigins,
  ]),
);

const useSecureCookies = authBaseUrl.startsWith("https://");

export const auth = betterAuth({
  baseURL: authBaseUrl,
  trustedOrigins,
  database: mongodbAdapter(db, {
    client,
  }),
  advanced: {
    useSecureCookies,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: useSecureCookies ? "none" : "lax",
      secure: useSecureCookies,
      path: "/",
    },
  },
   emailAndPassword: { 
    enabled: true, 
  }, 
  socialProviders: { 
    github: { 
      clientId: process.env.GITHUB_CLIENT_ID as string, 
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string, 
    }, 
  }, 
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "donor", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      bloodGroup: { type: "string", required: false },
      district: { type: "string", required: false },
      upazila: { type: "string", required: false },
    },
  },
});