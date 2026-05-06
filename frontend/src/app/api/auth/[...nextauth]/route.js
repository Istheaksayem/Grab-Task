import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
          
          console.log('🔐 Attempting authentication with backend:', apiUrl);
          
          // Call backend API for authentication
          const response = await fetch(`${apiUrl}/api/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          // Check if response is JSON
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            console.error('❌ Backend returned non-JSON response. Is the backend server running?');
            throw new Error('Backend server is not responding correctly. Please ensure it is running on port 5000.');
          }

          const result = await response.json();

          if (response.ok && result.success) {
            console.log('✅ Authentication successful');
            // Return user object
            return {
              id: result.data.id,
              email: result.data.email,
              name: result.data.name,
              role: result.data.role,
              vipTier: result.data.vipTier,
              balance: result.data.balance,
            };
          }

          console.error('❌ Authentication failed:', result.message);
          // Return null if authentication failed
          return null;
        } catch (error) {
          console.error('❌ Authentication error:', error.message);
          // Check if it's a connection error
          if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
            console.error('💡 Backend server is not running. Please start it with: cd backend && npm start');
          }
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = user.role;
        token.vipTier = user.vipTier;
        token.balance = user.balance;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.role = token.role;
        session.user.vipTier = token.vipTier;
        session.user.balance = token.balance;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
