// src/server/auth.ts
import NextAuth, { type DefaultSession, type User, type Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

/**
 * 1. CONTEXT
 *
 * This section defines the "contexts" that are available in the backend API.
 *
 * These allow you to access things when processing a request, like the database, the session, etc.
 *
 * This helper generates the "internals" for a tRPC context. The API handler and RSC clients each
 * wrap this and provides the required context.
 *
 * @see https://trpc.io/docs/server/context
 */
export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth();

  return {
    db,
    session,
    ...opts,
  };
};

/**
 * 2. INITIALIZATION
 *
 * This is where the tRPC API is initialized, connecting the context and transformer. We also parse
 * ZodErrors so that you get typesafety on the frontend if your procedure fails due to validation
 * errors on the backend.
 */
const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

/**
 * Create a server-side caller.
 *
 * @see https://trpc.io/docs/server/server-side-calls
 */
export const createCallerFactory = t.createCallerFactory;

/**
 * 3. ROUTER & PROCEDURE (THE IMPORTANT BIT)
 *
 * These are the pieces you use to build your tRPC API. You should import these a lot in the
 * "/src/server/api/routers" directory.
 */

/**
 * This is how you create new routers and sub-routers in your tRPC API.
 *
 * @see https://trpc.io/docs/router
 */
export const createTRPCRouter = t.router;

/**
 * Middleware for timing procedure execution and adding an artificial delay in development.
 *
 * You can remove this if you don't like it, but it can help catch unwanted waterfalls by simulating
 * network latency that would occur in production but not in local development.
 */
const timingMiddleware = t.middleware(async ({ next, path }) => {
  const start = Date.now();

  if (t._config.isDev) {
    // artificial delay in dev
    const waitMs = Math.floor(Math.random() * 400) + 100;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  const result = await next();

  const end = Date.now();
  console.log(`[TRPC] ${path} took ${end - start}ms to execute`);

  return result;
});

//usuario autenticado
const enforceUserIsAdmin = t.middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "No autenticado" });
  }

  // Buscamos en la BD si el usuario tiene un perfil de administrador
  const adminProfile = await ctx.db.administrador.findUnique({
    where: {
      usuario_id: BigInt(ctx.session.user.id), // Asegúrate que el id es BigInt
    },
  });

  if (!adminProfile) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acceso denegado. Se requiere rol de administrador." });
  }

  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});


/**
 * Public (unauthenticated) procedure
 *
 * This is the base piece you use to build new queries and mutations on your tRPC API. It does not
 * guarantee that a user querying is authorized, but you can still access user session data if they
 * are logged in.
 */
export const publicProcedure = t.procedure.use(timingMiddleware);

/**
 * Protected (authenticated) procedure
 *
 * If you want a query or mutation to ONLY be accessible to logged in users, use this. It verifies
 * the session is valid and guarantees `ctx.session.user` is not null.
 *
 * @see https://trpc.io/docs/procedures
 */
export const protectedProcedure = t.procedure
  .use(timingMiddleware)
  .use(({ ctx, next }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({
      ctx: {
        // infers the `session` as non-nullable
        session: { ...ctx.session, user: ctx.session.user },
      },
    });
  });


/**
 * Admin procedure
 */
export const adminProcedure = t.procedure.use(enforceUserIsAdmin);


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