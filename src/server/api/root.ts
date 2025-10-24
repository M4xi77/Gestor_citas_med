import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { medicoRouter } from "@/server/api/routers/medico";
import { usuarioRouter } from "@/server/api/routers/usuario";
import { pacienteRouter } from "@/server/api/routers/paciente";
import { previsionRouter } from "@/server/api/routers/prevision";
import { especialidadRouter } from "@/server/api/routers/especialidad";
import { agendaRouter } from "@/server/api/routers/agenda";
import { disponibilidadRouter } from "@/server/api/routers/disponibilidad";


/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  medico: medicoRouter,
  usuario: usuarioRouter,
  paciente:pacienteRouter,
  prevision:previsionRouter,
  especialidad:especialidadRouter,
  agenda:agendaRouter,
  disponibilidad:disponibilidadRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);


