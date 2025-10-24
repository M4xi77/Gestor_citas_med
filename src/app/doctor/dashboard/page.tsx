"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Users } from "lucide-react"
import { DoctorAppointmentsTable } from "@/components/doctor/appointments-table"
import { DoctorAvailabilityManager } from "@/components/doctor/availability-manager"
import { DoctorProfileEditor } from "@/components/doctor/profile-editor"

export default function DoctorDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState<"day" | "week" | "month">("day")

  // TODO: Conectar con tus APIs tRPC (agendaRouter.getMyAsDoctor)
  const stats = {
    today: 8,
    week: 42,
    month: 156,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Panel de Médico</h1>
            <p className="text-muted-foreground mt-2">Gestiona tus citas y disponibilidad</p>
          </div>
          <Button variant="outline" onClick={() => (window.location.href = "/")}>
            Cerrar Sesión
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card
            className={`border-primary/20 hover:border-primary/40 transition-all cursor-pointer ${
              selectedPeriod === "day" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedPeriod("day")}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Citas Hoy</CardTitle>
              <Calendar className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.today}</div>
              <p className="text-xs text-muted-foreground mt-1">Citas programadas para hoy</p>
            </CardContent>
          </Card>

          <Card
            className={`border-primary/20 hover:border-primary/40 transition-all cursor-pointer ${
              selectedPeriod === "week" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedPeriod("week")}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Esta Semana</CardTitle>
              <Clock className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.week}</div>
              <p className="text-xs text-muted-foreground mt-1">Citas en los próximos 7 días</p>
            </CardContent>
          </Card>

          <Card
            className={`border-primary/20 hover:border-primary/40 transition-all cursor-pointer ${
              selectedPeriod === "month" ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedPeriod("month")}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Este Mes</CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.month}</div>
              <p className="text-xs text-muted-foreground mt-1">Total de citas del mes</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="appointments" className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="appointments">Mis Citas</TabsTrigger>
            <TabsTrigger value="availability">Disponibilidad</TabsTrigger>
            <TabsTrigger value="profile">Mi Perfil</TabsTrigger>
          </TabsList>

          <TabsContent value="appointments" className="mt-6">
            <DoctorAppointmentsTable period={selectedPeriod} />
          </TabsContent>

          <TabsContent value="availability" className="mt-6">
            <DoctorAvailabilityManager />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <DoctorProfileEditor />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
