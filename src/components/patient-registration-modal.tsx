"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface PatientRegistrationModalProps {
  isOpen: boolean
  onClose: () => void
  onRegisterSuccess: (userId: bigint) => void
}

export function PatientRegistrationModal({ isOpen, onClose, onRegisterSuccess }: PatientRegistrationModalProps) {
  const [formData, setFormData] = useState({
    rut: "",
    nombres: "",
    apellidos: "",
    email: "",
    password: "",
    confirmPassword: "",
    celular: "",
    sexo: "Masculino" as "Masculino" | "Femenino" | "Otro",
    prevision_id: 1,
  })
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validaciones básicas
    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden")
      return
    }

    if (formData.password.length < 8 || formData.password.length > 16) {
      setError("La contraseña debe tener entre 8 y 16 caracteres")
      return
    }

    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,16}$/.test(formData.password)) {
      setError("La contraseña debe contener al menos una letra y un número")
      return
    }

    if (!/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/.test(formData.rut)) {
      setError("RUT inválido. Formato: 12.345.678-9")
      return
    }

    if (formData.celular && !/^\+569\d{8}$/.test(formData.celular)) {
      setError("Celular inválido. Formato: +56912345678")
      return
    }

    setIsLoading(true)

    try {
      // TODO: Replace with actual tRPC mutation
      // const result = await trpc.paciente.register.mutate({
      //   rut: formData.rut,
      //   nombres: formData.nombres,
      //   apellidos: formData.apellidos,
      //   email: formData.email,
      //   password: formData.password,
      //   celular: formData.celular || undefined,
      //   sexo: formData.sexo,
      //   prevision_id: formData.prevision_id,
      // })

      // Simulación de registro exitoso
      console.log("[v0] Registering patient:", formData)
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Simular ID de usuario creado
      const mockUserId = BigInt(Math.floor(Math.random() * 1000))
      onRegisterSuccess(mockUserId)
    } catch (err) {
      console.error("[v0] Registration error:", err)
      setError(err instanceof Error ? err.message : "Error al registrar el paciente. Por favor, intenta nuevamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Registro de Paciente</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
            disabled={isLoading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-muted-foreground mb-6">
          Para confirmar tu cita, necesitamos que te registres como paciente. Completa los siguientes datos:
        </p>

        {error && (
          <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rut" className="block text-sm font-medium text-foreground mb-2">
                RUT <span className="text-destructive">*</span>
              </label>
              <input
                id="rut"
                type="text"
                value={formData.rut}
                onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                placeholder="12.345.678-9"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email <span className="text-destructive">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="correo@ejemplo.com"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nombres" className="block text-sm font-medium text-foreground mb-2">
                Nombres <span className="text-destructive">*</span>
              </label>
              <input
                id="nombres"
                type="text"
                value={formData.nombres}
                onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                placeholder="Juan Carlos"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="apellidos" className="block text-sm font-medium text-foreground mb-2">
                Apellidos <span className="text-destructive">*</span>
              </label>
              <input
                id="apellidos"
                type="text"
                value={formData.apellidos}
                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                placeholder="Pérez González"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Contraseña <span className="text-destructive">*</span>
              </label>
              <input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Mínimo 8 caracteres"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-2">
                Confirmar Contraseña <span className="text-destructive">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Repite tu contraseña"
                required
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="celular" className="block text-sm font-medium text-foreground mb-2">
                Celular
              </label>
              <input
                id="celular"
                type="text"
                value={formData.celular}
                onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                placeholder="+56912345678"
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="sexo" className="block text-sm font-medium text-foreground mb-2">
                Sexo
              </label>
              <select
                id="sexo"
                value={formData.sexo}
                onChange={(e) => setFormData({ ...formData, sexo: e.target.value as typeof formData.sexo })}
                disabled={isLoading}
                className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              >
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prevision" className="block text-sm font-medium text-foreground mb-2">
              Previsión <span className="text-destructive">*</span>
            </label>
            <select
              id="prevision"
              value={formData.prevision_id}
              onChange={(e) => setFormData({ ...formData, prevision_id: Number.parseInt(e.target.value) })}
              required
              disabled={isLoading}
              className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              <option value={1}>Fonasa</option>
              <option value={2}>Isapre</option>
              <option value={3}>Particular</option>
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 bg-transparent"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Registrando..." : "Registrar y Confirmar Cita"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
