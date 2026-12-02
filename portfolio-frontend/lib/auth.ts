import { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { backendUrl } from "./backend";

export const authSecret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
if (!process.env.NEXTAUTH_URL && process.env.AUTH_URL) process.env.NEXTAUTH_URL = process.env.AUTH_URL;

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(credentials) {
        const response = await fetch(`${backendUrl}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });
        if (!response.ok) return null;
        const { user, token } = await response.json();
        return { ...user, backendToken: token };
      },
    }),
    ...(googleId && googleSecret ? [GoogleProvider({ clientId: googleId, clientSecret: googleSecret })] : []),
  ],
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  secret: authSecret,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!account.id_token) return "/login?error=GoogleVerification";
      try {
        const response = await fetch(`${backendUrl}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: account.id_token }),
        });
        if (response.status === 409) return "/login?error=GoogleAccountExists";
        if (response.status === 401) return "/login?error=GoogleVerification";
        if (!response.ok) return "/login?error=GoogleUnavailable";

        const signedIn = await response.json();
        if (typeof signedIn.user?.id !== "string" || typeof signedIn.token !== "string") {
          return "/login?error=GoogleUnavailable";
        }
        user.id = signedIn.user.id;
        user.backendToken = signedIn.token;
        return true;
      } catch {
        return "/login?error=GoogleUnavailable";
      }
    },
    async jwt({ token, user }) {
      if (user?.backendToken) {
        token.sub = user.id;
        token.backendToken = user.backendToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.backendToken && token.sub ? token.sub : "";
      return session;
    },
  },
};
