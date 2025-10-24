"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, UserCog, Stethoscope, Plus } from "lucide-react"

// --- IMPORTACIONES AÑADIDAS ---
import { api } from "@/trpc/react" // Importamos el cliente de tRPC
import { signOut } from "next-auth/react" // Importamos la función de cierre de sesión

// (Estas importaciones se mantienen, pero asegúrate de que existan)
import { CreateDoctorModal } from "@/components/admin/create-doctor-modal"
import { ManageSpecialtiesModal } from "@/components/admin/manage-specialties-modal"
import { ManageUsersTable } from "@/components/admin/manage-users-table"

export default function AdminDashboard() {
  const [showCreateDoctor, setShowCreateDoctor] = useState(false)
  const [showManageSpecialties, setShowManageSpecialties] = useState(false)

  // === CONECTAMOS CON TUS APIS TRPC ===
  const { data: pacientesData, isLoading: isLoadingPacientes } =
    api.paciente.getAll.useQuery();
  
  const { data: medicosData, isLoading: isLoadingMedicos } =
    api.medico.getAll.useQuery();

  const { data: especialidadesData, isLoading: isLoadingEspecialidades } =
    api.especialidad.getAll.useQuery();
  
  const { data: citasActivasData, isLoading: isLoadingCitas } =
    api.agenda.getAllActive.useQuery(); // <-- La API que acabamos de crear

  // Calculamos las estadísticas reales
  const stats = {
    totalPatients: pacientesData?.length ?? 0,
    totalDoctors: medicosData?.length ?? 0,
    activeAppointments: citasActivasData?.length ?? 0,
    specialties: especialidadesData?.length ?? 0,
  }

  const isLoading = 
    isLoadingPacientes || 
    isLoadingMedicos || 
    isLoadingEspecialidades || 
    isLoadingCitas;

  // Mostramos una pantalla de carga mientras se obtienen los datos
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Cargando datos del panel...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Panel de Administración</h1>
            <p className="text-muted-foreground mt-2">Gestiona médicos, pacientes y especialidades</p>
          </div>
          
          {/* --- BOTÓN DE CERRAR SESIÓN CORREGIDO --- */}
          <Button 
            variant="outline" 
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            Cerrar Sesión
          </Button>
        </div>

        {/* Stats Cards (Ahora conectadas) */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pacientes</CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalPatients}</div>
              <p className="text-xs text-muted-foreground mt-1">Pacientes registrados</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Médicos</CardTitle>
              <Stethoscope className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalDoctors}</div>
              <p className="text-xs text-muted-foreground mt-1">Médicos activos</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Citas Activas</CardTitle>
              <UserCog className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.activeAppointments}</div>
              <p className="text-xs text-muted-foreground mt-1">Citas programadas</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Especialidades</CardTitle>
              <Plus className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.specialties}</div>
              <p className="text-xs text-muted-foreground mt-1">Especialidades disponibles</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>Gestiona los recursos del sistema</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button onClick={() => setShowCreateDoctor(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Crear Médico
            </Button>
            <Button onClick={() => setShowManageSpecialties(true)} variant="outline" className="gap-2">
              <Stethoscope className="h-4 w-4" />
              Gestionar Especialidades
            </Button>
          </CardContent>
        </Card>

        {/* Users Management */}
        <Tabs defaultValue="doctors" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="doctors">Médicos</TabsTrigger>
            <TabsTrigger value="patients">Pacientes</TabsTrigger>
          </TabsList>
          <TabsContent value="doctors" className="mt-6">
            <ManageUsersTable userType="doctor" />
          </TabsContent>
          <TabsContent value="patients" className="mt-6">
            <ManageUsersTable userType="patient" />
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <CreateDoctorModal open={showCreateDoctor} onOpenChange={setShowCreateDoctor} />
      <ManageSpecialtiesModal open={showManageSpecialties} onOpenChange={setShowManageSpecialties} />
    </div>
  )
}