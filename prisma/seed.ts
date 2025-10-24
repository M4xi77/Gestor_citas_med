// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@tucorreo.com';
  const adminRut = '1.111.111-1';
  const adminPassword = 'adminSeguro123!';

  // 1. Hashear la contraseña
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  // 2. Verificar si el admin ya existe
  const existingAdmin = await prisma.usuario.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log('El administrador principal ya existe.');
    return;
  }

  // 3. Crear el usuario y el perfil de admin en una sola transacción
  await prisma.usuario.create({
    data: {
      rut: adminRut,
      email: adminEmail,
      password: hashedPassword,
      nombres: 'Admin',
      apellidos: 'Principal',
      activo: true,
      // Aquí creamos el perfil de admin anidado
      administrador: {
        create: {}, // Simplemente crea el registro de administrador vinculado
      },
    },
  });

  console.log('¡Administrador principal creado con éxito!');
  console.log(`Email: ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });