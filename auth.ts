import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const applicationUrl = process.env.NEXTAUTH_URL?.trim();
const useSecureCookies = applicationUrl?.startsWith("https://") ?? false;

function isValidApplicationUrl(value: string | undefined) {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}

export const isBackofficeAuthConfigured = Boolean(
  adminEmail &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail) &&
    process.env.GOOGLE_CLIENT_ID?.trim() &&
    process.env.GOOGLE_CLIENT_SECRET?.trim() &&
    (process.env.NEXTAUTH_SECRET?.trim().length ?? 0) >= 32 &&
    isValidApplicationUrl(applicationUrl),
);

export const authOptions: NextAuthOptions = {
  providers: isBackofficeAuthConfigured
    ? [
        GoogleProvider({
          clientId: process.env.GOOGLE_CLIENT_ID ?? "",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        }),
      ]
    : [],
  secret: process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name: `${useSecureCookies ? "__Secure-" : ""}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: useSecureCookies,
      },
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  pages: {
    error: "/backoffice",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      const verifiedProfileEmail =
        profile !== undefined &&
        "email_verified" in profile &&
        profile.email_verified === true;
      return (
        isBackofficeAuthConfigured &&
        account?.provider === "google" &&
        verifiedProfileEmail &&
        user.email?.trim().toLowerCase() === adminEmail
      );
    },
    async session({ session, token }) {
      if (session.user && typeof token.email === "string") {
        session.user.email = token.email;
      }
      return session;
    },
  },
};

const authHandler = NextAuth(authOptions);

export { authHandler as GET, authHandler as POST };
