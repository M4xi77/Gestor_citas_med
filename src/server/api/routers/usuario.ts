// src/server/api/routers/usuario.ts

import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const usuarioRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO UNIFICADO PARA ACTUALIZAR EL PERFIL
   * Un usuario logueado puede actualizar sus datos base (nombre, celular).
   * Si además tiene un perfil (médico, paciente), también puede actualizar
   * los datos específicos de ese perfil en la misma llamada.
   */
  updateProfile: protectedProcedure
    .input(
      z.object({
        // Datos del modelo Usuario
        nombres: z.string().min(1).optional(),
        apellidos: z.string().min(1).optional(),
        celular: z.string().optional(),
        sexo: z.enum(["Masculino", "Femenino", "Otro"]).optional(),

        // Objeto opcional con datos específicos del médico
        medicoData: z
          .object({
            numero_registro: z.number().optional(),
            modo_atencion: z
              .enum([
                "Fonasa",
                "Isapre",
                "Particular",
                "Fonasa_e_Isapre",
              ])
              .optional(),
          })
          .optional(),

        // 👇 NUEVO: Objeto opcional con datos específicos del paciente
        pacienteData: z
          .object({
            prevision_id: z.number().int().positive().optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const usuarioId = BigInt(ctx.session.user.id);
      const { medicoData, pacienteData, ...usuarioData } = input;

      return ctx.db.$transaction(async (prisma) => {
        // 1. Actualiza la información base en la tabla 'Usuario'
        const usuarioActualizado = await prisma.usuario.update({
          where: { id: usuarioId },
          data: usuarioData,
        });

        // 2. Si se enviaron datos de médico, actualiza el perfil de médico
        if (medicoData) {
          await prisma.medico.update({
            where: { usuario_id: usuarioId },
            data: medicoData,
          });
        }

        // 3. 👇 NUEVO: Si se enviaron datos de paciente, actualiza el perfil de paciente
        if (pacienteData) {
          // Esta operación fallará si el usuario no es un paciente,
          // protegiendo la integridad de los datos.
          await prisma.paciente.update({
            where: { usuario_id: usuarioId },
            data: pacienteData,
          });
        }

        return usuarioActualizado;
      });
    }),

    /**
   * PROCEDIMIENTO UNIFICADO PARA DESACTIVAR/REACTIVAR CUENTAS
   * Contiene la lógica de permisos para diferentes roles.
   */
  setActiveStatus: protectedProcedure
    .input(
      z.object({
        // El ID del usuario sobre el que se quiere actuar.
        usuarioId: z.bigint(),
        // El nuevo estado deseado.
        activo: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const solicitanteId = BigInt(ctx.session.user.id);
      const { usuarioId: objetivoId, activo } = input;

      // 1. VERIFICAR SI EL SOLICITANTE ES ADMINISTRADOR
      const adminProfile = await ctx.db.administrador.findUnique({
        where: { usuario_id: solicitanteId },
      });

      // Si es un administrador, tiene permiso para todo.
      if (adminProfile) {
        return ctx.db.usuario.update({
          where: { id: objetivoId },
          data: { activo },
        });
      }

      // 2. SI NO ES ADMIN, VERIFICAR SI ES UNA AUTO-DESACTIVACIÓN
      if (solicitanteId === objetivoId) {
        const perfilUsuario = await ctx.db.usuario.findUnique({
          where: { id: solicitanteId },
          include: { paciente: true, medico: true },
        });

        // Solo los pacientes pueden darse de baja a sí mismos.
        if (perfilUsuario?.paciente) {
          return ctx.db.usuario.update({
            where: { id: solicitanteId },
            data: { activo },
          });
        }
        
        // Si es un médico o cualquier otro rol intentando auto-desactivarse, se deniega.
        if (perfilUsuario?.medico) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Los médicos no pueden desactivar su propia cuenta. Contacte a un administrador.",
          });
        }
      }

      // 3. SI NO ES ADMIN Y NO ES UN PACIENTE AUTO-DESACTIVÁNDOSE, DENEGAR
      // Este es el caso de un usuario intentando desactivar a otro sin ser admin.
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "No tiene permiso para realizar esta acción.",
      });
    }),












});