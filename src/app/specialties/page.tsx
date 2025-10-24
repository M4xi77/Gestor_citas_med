"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Stethoscope, Search, User, Calendar, Filter, X } from "lucide-react"
import Link from "next/link"

// Tipos simulados basados en el schema
type Specialty = {
  id: number
  nombre: string
}

type Doctor = {
  id: bigint
  usuario_id: bigint
  numero_registro: number | null
  modo_atencion: string | null
  usuario: {
    nombres: string
    apellidos: string
  }
  medicoEspecialidad: Array<{
    especialidad: {
      nombre: string
    }
  }>
}

export default function SpecialtiesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState<number | null>(null)

  // TODO: Conectar con tRPC
  // const { data: specialties } = api.especialidad.getAll.useQuery()
  // const { data: doctors } = api.medico.getAll.useQuery()

  // Datos simulados para demostración
  const specialties: Specialty[] = [
    { id: 1, nombre: "Cardiología" },
    { id: 2, nombre: "Pediatría" },
    { id: 3, nombre: "Dermatología" },
    { id: 4, nombre: "Neurología" },
    { id: 5, nombre: "Traumatología" },
    { id: 6, nombre: "Oftalmología" },
  ]

  const doctors: Doctor[] = [
    {
      id: BigInt(1),
      usuario_id: BigInt(1),
      numero_registro: 12345,
      modo_atencion: "Fonasa_e_Isapre",
      usuario: { nombres: "María", apellidos: "González" },
      medicoEspecialidad: [{ especialidad: { nombre: "Cardiología" } }],
    },
    {
      id: BigInt(2),
      usuario_id: BigInt(2),
      numero_registro: 23456,
      modo_atencion: "Fonasa",
      usuario: { nombres: "Juan", apellidos: "Pérez" },
      medicoEspecialidad: [{ especialidad: { nombre: "Pediatría" } }],
    },
    {
      id: BigInt(3),
      usuario_id: BigInt(3),
      numero_registro: 34567,
      modo_atencion: "Isapre",
      usuario: { nombres: "Ana", apellidos: "Martínez" },
      medicoEspecialidad: [{ especialidad: { nombre: "Dermatología" } }],
    },
    {
      id: BigInt(4),
      usuario_id: BigInt(4),
      numero_registro: 45678,
      modo_atencion: "Particular",
      usuario: { nombres: "Carlos", apellidos: "López" },
      medicoEspecialidad: [{ especialidad: { nombre: "Cardiología" } }],
    },
  ]

  // Filtrar especialidades por búsqueda
  const filteredSpecialties = specialties.filter((specialty) =>
    specialty.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Filtrar médicos por especialidad seleccionada y búsqueda
  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.usuario.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.usuario.apellidos.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesSpecialty = selectedSpecialty
      ? doctor.medicoEspecialidad.some(
          (ms) => specialties.find((s) => s.id === selectedSpecialty)?.nombre === ms.especialidad.nombre,
        )
      : true

    return matchesSearch && matchesSpecialty
  })

  const handleSpecialtyClick = (specialtyId: number) => {
    setSelectedSpecialty(selectedSpecialty === specialtyId ? null : specialtyId)
  }

  const clearFilters = () => {
    setSelectedSpecialty(null)
    setSearchTerm("")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">MediConnect</span>
            </Link>
            <nav className="flex gap-4">
              <Link href="/appointments">
                <Button variant="ghost">Agendar Cita</Button>
              </Link>
              <Link href="/login">
                <Button>Iniciar Sesión</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold text-balance">Encuentra tu Especialista</h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Explora nuestras especialidades médicas y encuentra al profesional ideal para tu salud
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative mx-auto max-w-2xl">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar especialidad o médico..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-10"
            />
            {(searchTerm || selectedSpecialty) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Active Filters */}
        {selectedSpecialty && (
          <div className="mb-6 flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filtros activos:</span>
            <Badge variant="secondary" className="gap-1">
              {specialties.find((s) => s.id === selectedSpecialty)?.nombre}
              <button onClick={() => setSelectedSpecialty(null)} className="ml-1 hover:text-destructive">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Specialties Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-primary" />
                  Especialidades
                </CardTitle>
                <CardDescription>Selecciona una especialidad para filtrar</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {filteredSpecialties.map((specialty) => (
                    <button
                      key={specialty.id}
                      onClick={() => handleSpecialtyClick(specialty.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-all hover:border-primary hover:bg-primary/5 ${
                        selectedSpecialty === specialty.id ? "border-primary bg-primary/10" : "border-border"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{specialty.nombre}</span>
                        <Badge variant="outline">
                          {
                            doctors.filter((d) =>
                              d.medicoEspecialidad.some((ms) => ms.especialidad.nombre === specialty.nombre),
                            ).length
                          }
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Doctors List */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {selectedSpecialty
                  ? `Médicos de ${specialties.find((s) => s.id === selectedSpecialty)?.nombre}`
                  : "Todos los Médicos"}
              </h2>
              <Badge variant="secondary">
                {filteredDoctors.length} médico{filteredDoctors.length !== 1 ? "s" : ""}
              </Badge>
            </div>

            {filteredDoctors.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <User className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-lg font-medium">No se encontraron médicos</p>
                  <p className="text-sm text-muted-foreground">Intenta con otros filtros de búsqueda</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doctor) => (
                  <Card key={doctor.id.toString()} className="transition-all hover:shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                            <User className="h-8 w-8 text-primary" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold">
                              Dr. {doctor.usuario.nombres} {doctor.usuario.apellidos}
                            </h3>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {doctor.medicoEspecialidad.map((ms, idx) => (
                                <Badge key={idx} variant="secondary">
                                  {ms.especialidad.nombre}
                                </Badge>
                              ))}
                            </div>
                            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                              {doctor.numero_registro && <span>Reg. N° {doctor.numero_registro}</span>}
                              {doctor.modo_atencion && (
                                <Badge variant="outline">{doctor.modo_atencion.replace(/_/g, " ")}</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Link href={`/appointments?doctor=${doctor.id}`}>
                          <Button className="gap-2">
                            <Calendar className="h-4 w-4" />
                            Agendar Cita
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
