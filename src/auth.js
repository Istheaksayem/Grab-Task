import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const { auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        if (
          credentials.email === "admin@gmail.com" &&
          credentials.password === "123456"
        ) {
          return { id: "1", name: "Admin" };
        }
        return null;
      },
    }),
  ],
});