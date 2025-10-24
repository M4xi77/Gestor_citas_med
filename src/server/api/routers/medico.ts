import { z } from "zod";
import bcrypt from "bcryptjs";
import {createTRPCRouter,publicProcedure,adminProcedure,protectedProcedure} from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const medicoRouter = createTRPCRouter({

  // Procedimiento para obtener todos los médicos
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.db.medico.findMany({
      // Incluimos los datos del usuario relacionado para tener el nombre
      include: {
        usuario: {
          select: {
            nombres: true,
            apellidos: true,
          },
        },
        // Incluimos las especialidades del médico
        medicoEspecialidad: {
          include: {
            especialidad: {
              select: {
                nombre: true,
              },
            },
          },
        },
      },
    });
  }),

  // Procedimiento para obtener un médico por su ID
  getById: publicProcedure
    .input(z.object({ id: z.bigint() })) // Definimos que la entrada debe ser un objeto con un 'id' de tipo BigInt
    .query(({ ctx, input }) => {
      return ctx.db.medico.findUnique({
        where: { id: input.id },
        include: {
          usuario: true, // Incluimos toda la info del usuario
          disponibilidades: true, // Y sus disponibilidades [cite: 16]
        },
      });
    }),


    /**
    * PROCEDIMIENTO PARA CREAR UN MÉDICO (Solo Admins)
    * Crea un registro en la tabla 'Usuario' y luego en la tabla 'Medico'.
    * Usa una transacción para asegurar la integridad de los datos.
    */
  create: adminProcedure
    .input(
      z.object({
        // Datos para la tabla Usuario
        rut: z.string().regex(/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/, "RUT inválido. Formato: 12.345.678-9"),
        nombres: z.string().regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s'-]+$/, "El nombre solo puede contener letras, espacios, apóstrofes y guiones.").min(2, "El nombre debe tener al menos 2 caracteres."),
        apellidos: z.string().regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s'-]+$/, "El apellido solo puede contener letras, espacios, apóstrofes y guiones.").min(2, "El apellido debe tener al menos 2 caracteres."),
        email: z.string().email("Email inválido"),
        password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,16}$/, "La contraseña debe tener entre 8 y 16 caracteres, y contener al menos una letra y un número."),
        celular: z.string().regex(/^\+569\d{8}$/, "Celular inválido. Formato: +56912345678").optional(),

        // Datos específicos para la tabla Medico
        numero_registro: z.number().optional(),
        modo_atencion: z.enum(["Fonasa", "Isapre", "Particular", "Fonasa_e_Isapre"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {

      const { rut, password, ...userData } = input;

      // Verificar si el RUT o Email ya existen
      const existingUser = await ctx.db.usuario.findFirst({
        where: { OR: [{ rut: rut }, { email: input.email }] },
      });

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "El RUT o el email ya están registrados.",
        });
      }

      // Hashear la contraseña antes de guardarla
      const hashedPassword = await bcrypt.hash(password, 10);

      // Usamos una transacción para garantizar que ambas operaciones (crear usuario y crear médico)
      // se completen exitosamente. Si una falla, la otra se deshace (rollback).
      return ctx.db.$transaction(async (prisma) => {
        // 1. Crear el usuario
        const nuevoUsuario = await prisma.usuario.create({
          data: {
            rut: rut,
            password: hashedPassword,
            ...userData, // nombres, apellidos, email, celular
          },
        });

        // 2. Crear el perfil de médico asociado a ese usuario
        const nuevoMedico = await prisma.medico.create({
          data: {
            usuario_id: nuevoUsuario.id,
            numero_registro: input.numero_registro,
            modo_atencion: input.modo_atencion,
          },
        });

        return nuevoMedico;
      });
    }),


  /**
   * PROCEDIMIENTO PARA ELIMINAR UN MÉDICO (Restringido)
   * Por reglas de negocio, un médico no puede ser eliminado para mantener
   * la integridad de las citas históricas. En su lugar, debería ser desactivado.
   * Por ahora, esta operación está explícitamente prohibida.
   */
  delete: protectedProcedure
    .input(z.object({ id: z.bigint() }))
    .mutation(async ({ ctx, input }) => {
      // Por ahora, lanzamos un error para indicar que esta acción no está permitida.
      throw new TRPCError({
        code: "FORBIDDEN",
        message:
          "La eliminación de médicos no está permitida. Considere desactivar la cuenta.",
      });

      // Lógica futura (si se decidiera implementar):
      // - Solo un admin podría hacerlo.
      // - Se debería verificar que no tenga citas futuras.
      // - Lo ideal sería un "borrado lógico" (cambiar el campo 'activo' a 'false').
    }),

    /**
   * PROCEDIMIENTO PARA ASIGNAR UNA ESPECIALIDAD A UN MÉDICO (Solo Admins)
   */
  assignSpecialty: adminProcedure
    .input(
      z.object({
        medico_id: z.bigint(),
        especialidad_id: z.number().int(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 1. Verificar si la asignación ya existe para evitar duplicados
      const existingAssignment = await ctx.db.medicoEspecialidad.findUnique({
        where: {
          medico_id_especialidad_id: {
            medico_id: input.medico_id,
            especialidad_id: input.especialidad_id,
          },
        },
      });

      if (existingAssignment) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Este médico ya tiene asignada esta especialidad.",
        });
      }

      // 2. Crear el nuevo registro en la tabla puente
      return ctx.db.medicoEspecialidad.create({
        data: {
          medico_id: input.medico_id,
          especialidad_id: input.especialidad_id,
        },
      });
    }),

  /**
   * PROCEDIMIENTO PARA REMOVER UNA ESPECIALIDAD DE UN MÉDICO (Solo Admins)
   */
  removeSpecialty: adminProcedure
    .input(
      z.object({
        medico_id: z.bigint(),
        especialidad_id: z.number().int(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Prisma necesita el ID compuesto para encontrar y eliminar el registro
      return ctx.db.medicoEspecialidad.delete({
        where: {
          medico_id_especialidad_id: {
            medico_id: input.medico_id,
            especialidad_id: input.especialidad_id,
          },
        },
      });
    }),

});