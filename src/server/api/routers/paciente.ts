import { z } from "zod";
import bcrypt from "bcryptjs";
import {createTRPCRouter,publicProcedure,adminProcedure} from "@/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const pacienteRouter = createTRPCRouter({
  /**
   * PROCEDIMIENTO PÚBLICO PARA EL REGISTRO DE NUEVOS PACIENTES
   * Crea un 'Usuario' y un 'Paciente' en una sola transacción.
   */
  create: publicProcedure
    .input(
      z.object({
        // Datos para la tabla Usuario
        rut: z.string().regex(/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/, "RUT inválido. Formato: 12.345.678-9"),
        nombres: z.string().regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s'-]+$/, "El nombre solo puede contener letras, espacios, apóstrofes y guiones.").min(2, "El nombre debe tener al menos 2 caracteres."),
        apellidos: z.string().regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s'-]+$/, "El apellido solo puede contener letras, espacios, apóstrofes y guiones.").min(2, "El apellido debe tener al menos 2 caracteres."),
        email: z.string().email("Email inválido"),
        password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,16}$/,"La contraseña debe tener entre 8 y 16 caracteres, y contener al menos una letra y un número."),
        celular: z.string().regex(/^\+569\d{8}$/, "Celular inválido. Formato: +56912345678").optional(),
        sexo: z.enum(["Masculino", "Femenino", "Otro"]).optional(),
        // Dato específico para la tabla Paciente
        prevision_id: z.number().int().positive("Debe seleccionar una previsión"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { rut, email, password, prevision_id, ...usuarioData } = input;

      // 1. Verificar si el RUT o Email ya existen
      const existingUser = await ctx.db.usuario.findFirst({
        where: { OR: [{ rut }, { email }] },
      });

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "El RUT o el email ya están registrados.",
        });
      }

      // 2. Hashear la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // 3. Usamos una transacción para crear ambos registros de forma atómica
      return ctx.db.$transaction(async (prisma) => {
        const nuevoUsuario = await prisma.usuario.create({
          data: {
            rut,
            email,
            password: hashedPassword,
            ...usuarioData,
          },
        });

        await prisma.paciente.create({
          data: {
            usuario_id: nuevoUsuario.id,
            prevision_id: prevision_id,
          },
        });

        return nuevoUsuario; // Devolvemos el usuario creado
      });
    }),


  /**
   * PROCEDIMIENTO PARA OBTENER TODOS LOS PACIENTES (Solo Admins)
   */
  getAll: adminProcedure.query(({ ctx }) => {
    return ctx.db.paciente.findMany({
      include: {
        // Incluimos los datos del usuario para ver nombres, email, etc.
        usuario: true,
        // Incluimos el nombre de la previsión
        prevision: true,
      },
      orderBy: {
        usuario: {
          apellidos: 'asc',
        }
      }
    });
  }),
});