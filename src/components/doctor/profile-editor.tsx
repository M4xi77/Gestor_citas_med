"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Save } from "lucide-react"

export function DoctorProfileEditor() {
  // TODO: Obtener datos del usuario actual
  const [formData, setFormData] = useState({
    nombres: "Juan Carlos",
    apellidos: "González Pérez",
    celular: "+56912345678",
    sexo: "Masculino",
    numero_registro: "12345",
    modo_atencion: "Fonasa_e_Isapre",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // TODO: Conectar con usuarioRouter.updateProfile
    console.log("[v0] Updating profile:", formData)

    alert("Perfil actualizado exitosamente")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Mi Perfil
        </CardTitle>
        <CardDescription>
          Actualiza tu información personal (el nombre de registro no puede ser modificado)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombres">Nombres</Label>
              <Input
                id="nombres"
                value={formData.nombres}
                onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apellidos">Apellidos</Label>
              <Input
                id="apellidos"
                value={formData.apellidos}
                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="celular">Celular</Label>
            <Input
              id="celular"
              placeholder="+56912345678"
              value={formData.celular}
              onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sexo">Sexo</Label>
            <Select value={formData.sexo} onValueChange={(value) => setFormData({ ...formData, sexo: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Masculino">Masculino</SelectItem>
                <SelectItem value="Femenino">Femenino</SelectItem>
                <SelectItem value="Otro">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="numero_registro">Número de Registro</Label>
            <Input
              id="numero_registro"
              type="number"
              value={formData.numero_registro}
              onChange={(e) => setFormData({ ...formData, numero_registro: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="modo_atencion">Modo de Atención</Label>
            <Select
              value={formData.modo_atencion}
              onValueChange={(value) => setFormData({ ...formData, modo_atencion: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fonasa">Fonasa</SelectItem>
                <SelectItem value="Isapre">Isapre</SelectItem>
                <SelectItem value="Particular">Particular</SelectItem>
                <SelectItem value="Fonasa_e_Isapre">Fonasa e Isapre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full gap-2">
            <Save className="h-4 w-4" />
            Guardar Cambios
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
