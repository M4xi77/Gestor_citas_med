"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Clock } from "lucide-react"

export function DoctorAvailabilityManager() {
  const [newAvailability, setNewAvailability] = useState({
    dia: "",
    hora_inicio: "",
    hora_fin: "",
    duracion_min: "30",
  })

  // TODO: Conectar con disponibilidadRouter.getMyAvailability
  const [availabilities, setAvailabilities] = useState([
    { id: 1, dia: "Lunes", hora_inicio: "09:00", hora_fin: "13:00", duracion_min: 30 },
    { id: 2, dia: "Lunes", hora_inicio: "15:00", hora_fin: "18:00", duracion_min: 30 },
    { id: 3, dia: "Miércoles", hora_inicio: "09:00", hora_fin: "13:00", duracion_min: 30 },
  ])

  const handleCreate = () => {
    if (!newAvailability.dia || !newAvailability.hora_inicio || !newAvailability.hora_fin) {
      alert("Por favor completa todos los campos")
      return
    }

    // TODO: Conectar con disponibilidadRouter.create
    console.log("[v0] Creating availability:", newAvailability)

    setAvailabilities([
      ...availabilities,
      {
        id: Date.now(),
        ...newAvailability,
        duracion_min: Number.parseInt(newAvailability.duracion_min),
      },
    ])

    setNewAvailability({ dia: "", hora_inicio: "", hora_fin: "", duracion_min: "30" })
  }

  const handleDelete = (id: number) => {
    // TODO: Conectar con disponibilidadRouter.delete
    console.log("[v0] Deleting availability:", id)

    setAvailabilities(availabilities.filter((a) => a.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Create New Availability */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Agregar Disponibilidad
          </CardTitle>
          <CardDescription>Define tus horarios de atención</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dia">Día de la Semana</Label>
                <Select
                  value={newAvailability.dia}
                  onValueChange={(value) => setNewAvailability({ ...newAvailability, dia: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un día" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Lunes">Lunes</SelectItem>
                    <SelectItem value="Martes">Martes</SelectItem>
                    <SelectItem value="Miercoles">Miércoles</SelectItem>
                    <SelectItem value="Jueves">Jueves</SelectItem>
                    <SelectItem value="Viernes">Viernes</SelectItem>
                    <SelectItem value="Sabado">Sábado</SelectItem>
                    <SelectItem value="Domingo">Domingo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duracion">Duración por Cita (min)</Label>
                <Input
                  id="duracion"
                  type="number"
                  value={newAvailability.duracion_min}
                  onChange={(e) => setNewAvailability({ ...newAvailability, duracion_min: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hora_inicio">Hora Inicio</Label>
                <Input
                  id="hora_inicio"
                  type="time"
                  value={newAvailability.hora_inicio}
                  onChange={(e) => setNewAvailability({ ...newAvailability, hora_inicio: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hora_fin">Hora Fin</Label>
                <Input
                  id="hora_fin"
                  type="time"
                  value={newAvailability.hora_fin}
                  onChange={(e) => setNewAvailability({ ...newAvailability, hora_fin: e.target.value })}
                />
              </div>
            </div>

            <Button onClick={handleCreate} className="w-full gap-2">
              <Plus className="h-4 w-4" />
              Agregar Horario
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* List of Availabilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Mis Horarios de Atención
          </CardTitle>
          <CardDescription>Gestiona tus bloques de disponibilidad</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {availabilities.map((availability) => (
              <div
                key={availability.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div>
                  <h4 className="font-semibold text-foreground">{availability.dia}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {availability.hora_inicio} - {availability.hora_fin} ({availability.duracion_min} min por cita)
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(availability.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
