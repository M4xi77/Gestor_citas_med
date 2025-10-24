import { z } from "zod";
import {createTRPCRouter,protectedProcedure} from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const disponibilidadRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO PARA QUE UN MÉDICO OBTENGA SU PROPIA DISPONIBILIDAD
   */
  getMyAvailability: protectedProcedure.query(async ({ ctx }) => {
    const medico = await ctx.db.medico.findUnique({
      where: { usuario_id: BigInt(ctx.session.user.id) },
    });

    if (!medico) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Solo los médicos pueden consultar su disponibilidad.",
      });
    }

    return ctx.db.disponibilidadMedico.findMany({
      where: { medico_id: medico.id },
      orderBy: { dia: 'asc' },
    });
  }),

  /**
   * PROCEDIMIENTO PARA QUE UN MÉDICO CREE UN NUEVO BLOQUE DE DISPONIBILIDAD
   */
  create: protectedProcedure
    .input(
      z.object({
        dia: z.enum(["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado", "Domingo"]),
        hora_inicio: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato de hora inválido (HH:MM)"),
        hora_fin: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato de hora inválido (HH:MM)"),
        duracion_min: z.number().int().positive("La duración debe ser mayor a cero"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const medico = await ctx.db.medico.findUnique({
        where: { usuario_id: BigInt(ctx.session.user.id) },
      });

      if (!medico) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Solo los médicos pueden crear disponibilidad.",
        });
      }

      // Convertimos las horas de string a objetos Date para Prisma
      const startTime = new Date(`1970-01-01T${input.hora_inicio}:00.000Z`);
      const endTime = new Date(`1970-01-01T${input.hora_fin}:00.000Z`);

      return ctx.db.disponibilidadMedico.create({
        data: {
          medico_id: medico.id,
          dia: input.dia,
          hora_inicio: startTime,
          hora_fin: endTime,
          duracion_min: input.duracion_min,
        },
      });
    }),

  /**
   * PROCEDIMIENTO PARA QUE UN MÉDICO ELIMINE UN BLOQUE DE DISPONIBILIDAD
   */
  delete: protectedProcedure
    .input(z.object({ id: z.bigint() }))
    .mutation(async ({ ctx, input }) => {
      const medico = await ctx.db.medico.findUnique({
        where: { usuario_id: BigInt(ctx.session.user.id) },
      });

      if (!medico) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // Verificamos que el bloque de disponibilidad que se intenta borrar
      // realmente pertenezca al médico que está haciendo la solicitud.
      const disponibilidad = await ctx.db.disponibilidadMedico.findUnique({
        where: { id: input.id },
      });

      if (!disponibilidad || disponibilidad.medico_id !== medico.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "No tienes permiso para eliminar este bloque de horario.",
        });
      }
      
      return ctx.db.disponibilidadMedico.delete({
        where: { id: input.id },
      });
    }),
});