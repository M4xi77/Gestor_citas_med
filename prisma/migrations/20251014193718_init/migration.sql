-- CreateEnum
CREATE TYPE "DiaSemana" AS ENUM ('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo');

-- CreateEnum
CREATE TYPE "ModoAtencionTipo" AS ENUM ('Fonasa', 'Isapre', 'Particular', 'Fonasa e Isapre');

-- CreateEnum
CREATE TYPE "SexoTipo" AS ENUM ('Masculino', 'Femenino', 'Otro');

-- CreateEnum
CREATE TYPE "CanalNotificacion" AS ENUM ('Email', 'SMS', 'WhatsApp');

-- CreateEnum
CREATE TYPE "EstadoNotificacion" AS ENUM ('Pendiente', 'Enviado', 'Fallido');

-- CreateEnum
CREATE TYPE "EstadoCita" AS ENUM ('Programada', 'Confirmada', 'Cancelada', 'Completada', 'No Asistió');

-- CreateEnum
CREATE TYPE "TipoEntradaAgenda" AS ENUM ('Cita', 'Bloqueo');

-- CreateTable
CREATE TABLE "usuario" (
    "id" BIGSERIAL NOT NULL,
    "rut" VARCHAR(12) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "nombres" VARCHAR(100) NOT NULL,
    "apellidos" VARCHAR(100) NOT NULL,
    "celular" VARCHAR(15),
    "email" VARCHAR(255),
    "sexo" "SexoTipo",
    "activo" BOOLEAN DEFAULT true,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prevision" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,

    CONSTRAINT "prevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "especialidad" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,

    CONSTRAINT "especialidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medico" (
    "id" BIGSERIAL NOT NULL,
    "usuario_id" BIGINT NOT NULL,
    "numero_registro" INTEGER,
    "modo_atencion" "ModoAtencionTipo",

    CONSTRAINT "medico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paciente" (
    "id" BIGSERIAL NOT NULL,
    "usuario_id" BIGINT NOT NULL,
    "prevision_id" INTEGER,

    CONSTRAINT "paciente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "administrador" (
    "id" BIGSERIAL NOT NULL,
    "usuario_id" BIGINT NOT NULL,

    CONSTRAINT "administrador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medico_especialidad" (
    "medico_id" BIGINT NOT NULL,
    "especialidad_id" INTEGER NOT NULL,

    CONSTRAINT "medico_especialidad_pkey" PRIMARY KEY ("medico_id","especialidad_id")
);

-- CreateTable
CREATE TABLE "disponibilidad_medico" (
    "id" BIGSERIAL NOT NULL,
    "medico_id" BIGINT NOT NULL,
    "dia" "DiaSemana" NOT NULL,
    "hora_inicio" TIME NOT NULL,
    "hora_fin" TIME NOT NULL,
    "duracion_min" SMALLINT NOT NULL,
    "activo" BOOLEAN DEFAULT true,

    CONSTRAINT "disponibilidad_medico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agenda" (
    "id" BIGSERIAL NOT NULL,
    "medico_id" BIGINT NOT NULL,
    "paciente_id" BIGINT,
    "hora_inicio" TIMESTAMPTZ(6) NOT NULL,
    "hora_fin" TIMESTAMPTZ(6) NOT NULL,
    "motivo" TEXT NOT NULL,
    "estado_cita" "EstadoCita",
    "tipo" "TipoEntradaAgenda" NOT NULL,

    CONSTRAINT "agenda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" BIGSERIAL NOT NULL,
    "agenda_id" BIGINT NOT NULL,
    "canal" "CanalNotificacion" NOT NULL,
    "programada_para" DATE NOT NULL,
    "estado" "EstadoNotificacion" NOT NULL DEFAULT 'Pendiente',

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_rut_key" ON "usuario"("rut");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "prevision_nombre_key" ON "prevision"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "especialidad_nombre_key" ON "especialidad"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "medico_usuario_id_key" ON "medico"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "medico_numero_registro_key" ON "medico"("numero_registro");

-- CreateIndex
CREATE UNIQUE INDEX "paciente_usuario_id_key" ON "paciente"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "administrador_usuario_id_key" ON "administrador"("usuario_id");

-- AddForeignKey
ALTER TABLE "medico" ADD CONSTRAINT "medico_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paciente" ADD CONSTRAINT "paciente_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paciente" ADD CONSTRAINT "paciente_prevision_id_fkey" FOREIGN KEY ("prevision_id") REFERENCES "prevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "administrador" ADD CONSTRAINT "administrador_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medico_especialidad" ADD CONSTRAINT "medico_especialidad_medico_id_fkey" FOREIGN KEY ("medico_id") REFERENCES "medico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medico_especialidad" ADD CONSTRAINT "medico_especialidad_especialidad_id_fkey" FOREIGN KEY ("especialidad_id") REFERENCES "especialidad"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disponibilidad_medico" ADD CONSTRAINT "disponibilidad_medico_medico_id_fkey" FOREIGN KEY ("medico_id") REFERENCES "medico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agenda" ADD CONSTRAINT "agenda_medico_id_fkey" FOREIGN KEY ("medico_id") REFERENCES "medico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agenda" ADD CONSTRAINT "agenda_paciente_id_fkey" FOREIGN KEY ("paciente_id") REFERENCES "paciente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificaciones" ADD CONSTRAINT "notificaciones_agenda_id_fkey" FOREIGN KEY ("agenda_id") REFERENCES "agenda"("id") ON DELETE CASCADE ON UPDATE CASCADE;
