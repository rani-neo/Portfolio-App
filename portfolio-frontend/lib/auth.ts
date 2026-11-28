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
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  secret: authSecret,
  callbacks: {
    async jwt({ token, user, account }) {
      if (account?.provider === "google") {
        const response = await fetch(`${backendUrl}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: account.id_token }),
        });
        if (!response.ok) throw new Error("Could not sign in with Google");
        const signedIn = await response.json();
        token.sub = signedIn.user.id;
        token.backendToken = signedIn.token;
      } else if (user && "backendToken" in user) {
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
