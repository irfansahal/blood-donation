import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("blood-donation")
export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      bloodGroup: { type: "string", required: true, input: true },
      district: { type: "string", required: true, input: true },
      upazila: { type: "string", required: true, input: true },
      role: { type: "string", required: false, input: false,   defaultValue: "donor" },
      status: { type: "string", required: false, input: false,   defaultValue: "active" },
    },
  },
})
