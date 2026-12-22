import { createAuthClient } from "better-auth/react"
import type { BetterAuthClientPlugin } from "better-auth/client"

/**
 * Type-only mirror of `user.additionalFields` in lib/auth.ts.
 * It has no runtime behaviour — it just lets the client know that
 * sign-up accepts bloodGroup, district and upazila.
 */
const additionalUserFieldsPlugin = {
  id: "additional-user-fields",
  $InferServerPlugin: {
    schema: {
      user: {
        fields: {
          bloodGroup: { type: "string", required: true, input: true },
          district: { type: "string", required: true, input: true },
          upazila: { type: "string", required: true, input: true },
          role: { type: "string", required: false, input: false ,   defaultValue: "donor",},
          status: { type: "string", required: false, input: false,   defaultValue: "active" }
        },
      },
    },
  },
} as const satisfies BetterAuthClientPlugin

export const authClient = createAuthClient({
  /** Auth routes are served by this same Next.js app (app/api/auth),
   *  so omitting baseURL makes requests stay on the current origin. */
  plugins: [additionalUserFieldsPlugin],
})
