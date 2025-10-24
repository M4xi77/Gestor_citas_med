import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    rut: string;
    rol: string;
  }

  interface Session {
    user: {
      id?: string;
      rut?: string;
      rol?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface JWT {
    id?: string;
    rut?: string;
    rol?: string;
  }
}
