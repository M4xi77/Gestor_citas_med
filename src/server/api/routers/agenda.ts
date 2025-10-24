import { z } from "zod";
import {createTRPCRouter,publicProcedure,adminProcedure,protectedProcedure} from "@/server/api/trpc";
import { DiaSemana } from "@prisma/client"; 
import { TRPCError } from "@trpc/server";

export const agendaRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO PARA QUE UN PACIENTE AGENTE UNA CITA
   */
  bookAppointment: protectedProcedure
    .input(
      z.object({
        medico_id: z.string().transform(val => BigInt(val)),
        hora_inicio: z.date(),
        motivo: z.string().min(5, "El motivo es muy corto"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const paciente = await ctx.db.paciente.findUnique({
        where: { usuario_id: BigInt(ctx.session.user.id) },
      });

      if (!paciente) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Solo los pacientes pueden agendar citas.",
        });
      }

      // Obtener la duración de atención del médico
      const medico = await ctx.db.medico.findUnique({
        where: { id: input.medico_id },
      });

      if (!medico) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Médico no encontrado.",
        });
      }

      // Usar la duración del médico, o 30 minutos por defecto
      const duracionMinutos = medico.duracion_cita_min ?? 30;
      const hora_fin = new Date(input.hora_inicio.getTime() + duracionMinutos * 60000);

      return ctx.db.agenda.create({
        data: {
          medico_id: input.medico_id,
          paciente_id: paciente.id,
          hora_inicio: input.hora_inicio,
          hora_fin: hora_fin,
          motivo: input.motivo,
          estado_cita: "Programada",
          tipo: "Cita",
        },
      });
    }),

  /**
   * PROCEDIMIENTO PARA CANCELAR UNA CITA
   */
  cancelAppointment: protectedProcedure
    .input(z.object({ agendaId: z.string().transform(val => BigInt(val)) }))
    .mutation(async ({ ctx, input }) => {
      const solicitanteId = BigInt(ctx.session.user.id);

      const cita = await ctx.db.agenda.findUnique({
        where: { id: input.agendaId },
        include: { paciente: true, medico: true },
      });

      if (!cita) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Cita no encontrada." });
      }

      // Verificar permisos
      const esPaciente = cita.paciente?.usuario_id === solicitanteId;
      const esMedico = cita.medico.usuario_id === solicitanteId;
      const esAdmin = ctx.session.user.rol === "ADMIN";

      if (!esPaciente && !esMedico && !esAdmin) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "No tienes permiso para cancelar esta cita.",
        });
      }

      // La regla de las 24 horas no aplica para administradores
      if (!esAdmin) {
        const ahora = new Date();
        const horaCita = cita.hora_inicio;
        const diferenciaMilisegundos = horaCita.getTime() - ahora.getTime();
        const diferenciaHoras = diferenciaMilisegundos / (1000 * 60 * 60);

        if (diferenciaHoras < 24) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "La cita solo puede ser cancelada con más de 24 horas de antelación.",
          });
        }
      }

      return ctx.db.agenda.update({
        where: { id: input.agendaId },
        data: { estado_cita: "Cancelada" },
      });
    }),

  /**
   * PROCEDIMIENTOS PARA OBTENER CITAS
   */
  getMyAsPatient: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.agenda.findMany({
      where: { paciente: { usuario_id: BigInt(ctx.session.user.id) } },
      include: { medico: { include: { usuario: true } } },
      orderBy: { hora_inicio: 'desc' },
    });
  }),
  
  getMyAsDoctor: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.agenda.findMany({
      where: { medico: { usuario_id: BigInt(ctx.session.user.id) } },
      include: { paciente: { include: { usuario: true } } },
      orderBy: { hora_inicio: 'desc' },
    });
  }),

  /**
   * PROCEDIMIENTO PÚBLICO PARA OBTENER LOS HORARIOS DISPONIBLES
   */
  getAvailableSlots: publicProcedure
    .input(
      z.object({
        medicoId: z.string().transform(val => BigInt(val)),
        fecha: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { medicoId, fecha } = input;

      // Obtener día de la semana
      const dayIndex = fecha.getDay();
      const diasSemana: DiaSemana[] = ["Domingo", "Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado"];
      const diaSeleccionado = diasSemana[dayIndex];

      if (!diaSeleccionado) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Fecha inválida." });
      }

      // Buscar disponibilidad
      const disponibilidad = await ctx.db.disponibilidadMedico.findFirst({
        where: {
          medico_id: medicoId,
          dia: diaSeleccionado,
          activo: true,
        },
      });

      if (!disponibilidad) {
        return [];
      }
      
      // Obtener ocupaciones del día
      const inicioDelDia = new Date(fecha);
      inicioDelDia.setHours(0, 0, 0, 0);
      const finDelDia = new Date(fecha);
      finDelDia.setHours(23, 59, 59, 999);

      const ocupaciones = await ctx.db.agenda.findMany({
        where: {
          medico_id: medicoId,
          hora_inicio: {
            gte: inicioDelDia,
            lt: finDelDia,
          },
          NOT: {
            estado_cita: "Cancelada"
          }
        },
      });

      // Generar slots disponibles
      const slotsDisponibles = [];
      const duracionCita = disponibilidad.duracion_min;
      
      let slotActual = new Date(fecha);
      slotActual.setHours(
        disponibilidad.hora_inicio.getHours(), 
        disponibilidad.hora_inicio.getMinutes(), 
        0, 
        0
      );

      const horaFinTrabajo = new Date(fecha);
      horaFinTrabajo.setHours(
        disponibilidad.hora_fin.getHours(), 
        disponibilidad.hora_fin.getMinutes(), 
        0, 
        0
      );
      
      while (slotActual < horaFinTrabajo) {
        const estaOcupado = ocupaciones.some(ocupacion => 
          slotActual.getTime() >= ocupacion.hora_inicio.getTime() && 
          slotActual.getTime() < ocupacion.hora_fin.getTime()
        );

        if (!estaOcupado && slotActual > new Date()) {
          slotsDisponibles.push(new Date(slotActual));
        }
        
        slotActual.setMinutes(slotActual.getMinutes() + duracionCita);
      }

      return slotsDisponibles;
    }),

  /**
   * PROCEDIMIENTO PARA BLOQUEAR HORARIOS
   */
  createBlock: protectedProcedure
    .input(
      z.object({
        hora_inicio: z.date(),
        hora_fin: z.date(),
        motivo: z.string().min(3, "El motivo es muy corto").default("Bloqueado"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const medico = await ctx.db.medico.findUnique({
        where: { usuario_id: BigInt(ctx.session.user.id) },
      });

      if (!medico) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Solo los médicos pueden bloquear horarios.",
        });
      }

      if (input.hora_fin <= input.hora_inicio) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "La hora de finalización debe ser posterior a la hora de inicio.",
        });
      }

      return ctx.db.agenda.create({
        data: {
          medico_id: medico.id,
          paciente_id: null,
          hora_inicio: input.hora_inicio,
          hora_fin: input.hora_fin,
          motivo: input.motivo,
          estado_cita: null,
          tipo: "Bloqueo",
        },
      });
    }),

  /**
   * OBTENER TODAS LAS CITAS ACTIVAS (ADMIN)
   */
  getAllActive: adminProcedure.query(({ ctx }) => {
    return ctx.db.agenda.findMany({
      where: {
        estado_cita: {
          in: ["Programada", "Confirmada"],
        },
        hora_inicio: {
          gte: new Date(),
        },
      },
      include: {
        medico: {
          include: { usuario: true }
        },
        paciente: {
          include: { usuario: true }
        }
      },
      orderBy: { hora_inicio: 'asc' },
    });
  }),
});