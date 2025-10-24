"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, User } from "lucide-react"

interface DoctorAppointmentsTableProps {
  period: "day" | "week" | "month"
}

export function DoctorAppointmentsTable({ period }: DoctorAppointmentsTableProps) {
  // TODO: Conectar con agendaRouter.getMyAsDoctor
  const appointments = [
    {
      id: 1,
      paciente: "Juan Pérez",
      fecha: "2024-01-15",
      hora: "09:00",
      motivo: "Control general",
      estado: "Programada",
    },
    {
      id: 2,
      paciente: "María González",
      fecha: "2024-01-15",
      hora: "10:00",
      motivo: "Consulta por dolor",
      estado: "Programada",
    },
    {
      id: 3,
      paciente: "Pedro Rodríguez",
      fecha: "2024-01-15",
      hora: "11:30",
      motivo: "Seguimiento tratamiento",
      estado: "Completada",
    },
  ]

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "Programada":
        return "default"
      case "Completada":
        return "secondary"
      case "Cancelada":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Mis Citas - {period === "day" ? "Hoy" : period === "week" ? "Esta Semana" : "Este Mes"}
        </CardTitle>
        <CardDescription>Visualiza y gestiona tus citas médicas</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">{appointment.paciente}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{appointment.motivo}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {appointment.fecha}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {appointment.hora}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={getStatusColor(appointment.estado)}>{appointment.estado}</Badge>
                {appointment.estado === "Programada" && (
                  <Button variant="outline" size="sm">
                    Ver Detalles
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
