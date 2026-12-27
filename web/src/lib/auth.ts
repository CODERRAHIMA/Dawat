import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.DATABASE_URL as string);
const db = client.db("dawatDB");

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  // Default user role
  user: {
    additionalFields: {
      role: {
        type: ["CUSTOMER", "CATERING_MANAGER", "ADMIN"],
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },
    },
  },
  
  database: mongodbAdapter(db, {
    client,
  }),
});
