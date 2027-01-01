import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

const allowedEmail = process.env.AUTH_ALLOWED_EMAIL?.trim().toLowerCase();

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  trustHost: true,
  callbacks: {
    async signIn({ user, profile }) {
      if (profile && 'email_verified' in profile && profile.email_verified === false) return false;
      if (allowedEmail && user.email?.toLowerCase() !== allowedEmail) return false;
      return Boolean(user.email);
    },
    authorized({ auth, request }) {
      return request.nextUrl.pathname === '/login' || Boolean(auth?.user);
    },
  },
});
