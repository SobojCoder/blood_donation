import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL  as string);
const db = client.db("Blood_Donation");

const authBaseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const useSecureCookies =
  authBaseUrl.startsWith("https://") ||
  (!authBaseUrl.startsWith("http://") &&
    process.env.NODE_ENV === "production");

export const auth = betterAuth({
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