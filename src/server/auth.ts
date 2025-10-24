// src/server/auth.ts
import NextAuth, { type DefaultSession, type User, type Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      rut: string;
      rol: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    rut: string;
    rol: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    rut: string;
    rol: string;
  }
}

export const authConfig = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        rut: { label: "RUT", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.rut || !credentials?.password) {
          return null;
        }

        const rut = credentials.rut as string;
        const password = credentials.password as string;

        const usuario = await db.usuario.findUnique({ where: { rut } });
        
        if (!usuario) {
          return null;
        }

        const passwordValida = await bcrypt.compare(password, usuario.password);
        
        if (!passwordValida) {
          return null;
        }

        if (!usuario.activo) {
          return null;
        }

        let userRol = "PACIENTE";
        const admin = await db.administrador.findUnique({ 
          where: { usuario_id: usuario.id } 
        });
        
        if (admin) {
          userRol = "ADMIN";
        } else {
          const medico = await db.medico.findUnique({ 
            where: { usuario_id: usuario.id } 
          });
          if (medico) userRol = "MEDICO";
        }

        return {
          id: usuario.id.toString(),
          name: `${usuario.nombres} ${usuario.apellidos}`,
          email: usuario.email,
          rut: usuario.rut,
          rol: userRol,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }: { token: JWT; user: User | null }) {
      if (user) {
        token.id = user.id;
        token.rut = user.rut;
        token.rol = user.rol;
      }
      return token;
    },
    session({ session, token }: { session: Session; token: JWT }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.rut = token.rut;
        session.user.rol = token.rol;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt" as const,
  },
  pages: {
    signIn: "/login",
  },
};

// Crear la instancia de NextAuth
const nextAuthInstance = NextAuth(authConfig);

// Exportar la función auth para uso en el servidor
export const auth = nextAuthInstance.auth;
export const signIn = nextAuthInstance.signIn;
export const signOut = nextAuthInstance.signOut;