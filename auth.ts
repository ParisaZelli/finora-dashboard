import "server-only";

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { findDemoUserById } from "@/server/auth/demo-users";

const demoLoginSchema = z.object({
  accountId: z.enum(["demo-admin", "demo-operator", "demo-viewer"]),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 60 * 60,
  },

  pages: {
    signIn: "/en/login",
  },

  providers: [
    Credentials({
      name: "Finora Demo",

      credentials: {
        accountId: {
          label: "Demo account",
          type: "text",
        },
      },

      async authorize(credentials) {
        if (process.env.FINORA_DEMO_AUTH !== "true") {
          return null;
        }

        const result = demoLoginSchema.safeParse(credentials);

        if (!result.success) {
          return null;
        }

        const user = findDemoUserById(result.data.accountId);

        if (!user) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
});
