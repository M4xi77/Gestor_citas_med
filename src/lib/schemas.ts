// lib/schemas.ts
import { z } from "zod";

// Definimos el esquema de validación del lado del cliente
export const loginSchema = z.object({
  // Usamos la misma regex que definimos para el registro.
  // La base de datos guardará el RUT con puntos, así que el login debe usarlo.
  rut: z.string().regex(/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/, "RUT inválido. Formato: 12.345.678-9"),
  
  // Solo validamos que la contraseña no esté vacía en el cliente.
  // El backend (auth.ts) se encarga de la validación real.
  password: z.string().min(1, "La contraseña es requerida"),
});

// Exportamos el tipo para usarlo en nuestro formulario
export type LoginInput = z.infer<typeof loginSchema>;