import { z } from "zod";
import {createTRPCRouter,publicProcedure,adminProcedure} from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const especialidadRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO PÚBLICO PARA OBTENER TODAS LAS ESPECIALIDADES
   * Usado en los perfiles de los médicos y en los formularios de búsqueda.
   */
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.db.especialidad.findMany({
      orderBy: {
        nombre: 'asc',
      }
    });
  }),

  /**
   * PROCEDIMIENTO PARA CREAR UNA NUEVA ESPECIALIDAD (Solo Admins)
   */
  create: adminProcedure
    .input(z.object({ nombre: z.string().min(3, "El nombre es demasiado corto") }))
    .mutation(async ({ ctx, input }) => {
      // Evitar duplicados
      const existingEspecialidad = await ctx.db.especialidad.findFirst({
        where: { nombre: { equals: input.nombre, mode: 'insensitive' } },
      });

      if (existingEspecialidad) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Ya existe una especialidad con ese nombre.',
        });
      }

      return ctx.db.especialidad.create({
        data: {
          nombre: input.nombre,
        },
      });
    }),

  /**
   * PROCEDIMIENTO PARA ACTUALIZAR UNA ESPECIALIDAD (Solo Admins)
   */
  update: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        nombre: z.string().min(3, "El nombre es demasiado corto"),
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.db.especialidad.update({
        where: { id: input.id },
        data: { nombre: input.nombre },
      });
    }),

  /**
   * PROCEDIMIENTO PARA ELIMINAR UNA ESPECIALIDAD (Solo Admins)
   */
  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      // Verificar si alguna especialidad está siendo usada por un médico
      const medicosAsociados = await ctx.db.medicoEspecialidad.count({
        where: { especialidad_id: input.id },
      });

      if (medicosAsociados > 0) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `No se puede eliminar. ${medicosAsociados} médico(s) están asociados a esta especialidad.`,
        });
      }
      
      return ctx.db.especialidad.delete({
        where: { id: input.id },
      });
    }),

    
});