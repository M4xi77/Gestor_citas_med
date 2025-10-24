import { z } from "zod";
import {createTRPCRouter,publicProcedure,adminProcedure} from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const previsionRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO PÚBLICO PARA OBTENER TODAS LAS PREVISIONES
   * Usado en formularios de registro y edición de perfil para llenar los <select>.
   */
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.db.prevision.findMany({
      orderBy: {
        nombre: 'asc',
      }
    });
  }),

  /**
   * PROCEDIMIENTO PARA CREAR UNA NUEVA PREVISIÓN (Solo Admins)
   */
  create: adminProcedure
    .input(z.object({ nombre: z.string().min(2, "El nombre es demasiado corto") }))
    .mutation(async ({ ctx, input }) => {
      // Verificar que no exista una con el mismo nombre para evitar duplicados
      const existingPrevision = await ctx.db.prevision.findFirst({
        where: { nombre: { equals: input.nombre, mode: 'insensitive' } },
      });

      if (existingPrevision) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Ya existe una previsión con ese nombre.',
        });
      }

      return ctx.db.prevision.create({
        data: {
          nombre: input.nombre,
        },
      });
    }),

  /**
   * PROCEDIMIENTO PARA ACTUALIZAR UNA PREVISIÓN (Solo Admins)
   */
  update: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        nombre: z.string().min(2, "El nombre es demasiado corto"),
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.db.prevision.update({
        where: { id: input.id },
        data: { nombre: input.nombre },
      });
    }),

  /**
   * PROCEDIMIENTO PARA ELIMINAR UNA PREVISIÓN (Solo Admins)
   */
  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      // Opcional: Verificar si algún paciente está usando esta previsión antes de borrar
      const pacientesAsociados = await ctx.db.paciente.count({
        where: { prevision_id: input.id },
      });

      if (pacientesAsociados > 0) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `No se puede eliminar. ${pacientesAsociados} paciente(s) están asociados a esta previsión.`,
        });
      }
      
      return ctx.db.prevision.delete({
        where: { id: input.id },
      });
    }),



    
});