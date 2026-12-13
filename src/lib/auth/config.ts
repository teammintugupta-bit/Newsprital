import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users, roles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { RoleSlug } from "./permissions";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const [user] = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            password: users.password,
            isActive: users.isActive,
            emailVerifiedAt: users.emailVerifiedAt,
            roleId: users.roleId,
          })
          .from(users)
          .where(eq(users.email, email.toLowerCase().trim()))
          .limit(1);

        if (!user || !user.isActive) return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        const [role] = await db.select().from(roles).where(eq(roles.id, user.roleId)).limit(1);

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: (role?.slug ?? "user") as RoleSlug,
          emailVerified: !!user.emailVerifiedAt,
        };
      },
    }),
  ],
  callbacks: {
    // Without this, sign-in/sign-out redirects (relative URLs like
    // signOut({ callbackUrl: "/login" })) are resolved against Auth.js's
    // own inferred base URL, which can end up as the Vercel-assigned
    // *.vercel.app domain rather than the custom domain the person is
    // actually browsing on — sending them to the wrong host after logout.
    // Anchor every redirect to APP_URL instead, the same canonical-domain
    // env var already used for metadataBase and password-reset links.
    redirect({ url, baseUrl }) {
      const appUrl = process.env.APP_URL || baseUrl;
      if (url.startsWith("/")) return `${appUrl}${url}`;
      try {
        if (new URL(url).origin === new URL(appUrl).origin) return url;
      } catch {
        // fall through
      }
      return appUrl;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: RoleSlug }).role;
        token.emailVerified = (user as { emailVerified: boolean }).emailVerified;
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { role?: RoleSlug }).role = token.role as RoleSlug;
        (session.user as unknown as { emailVerified?: boolean }).emailVerified = token.emailVerified as boolean;
      }
      return session;
    },
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
});
