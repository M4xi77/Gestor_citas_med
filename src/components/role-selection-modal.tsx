"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type UserRole = "medico" | "paciente" | "administrador"

interface RoleSelectionModalProps {
  roles: UserRole[]
  userName: string
  onSelectRole: (role: UserRole) => void
  onClose: () => void
}

const roleConfig = {
  medico: {
    label: "Médico",
    description: "Acceder al panel de gestión de citas y pacientes",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
    color: "text-primary",
    bgColor: "bg-primary/10 hover:bg-primary/20",
  },
  paciente: {
    label: "Paciente",
    description: "Ver mis citas y gestionar mi información médica",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
    color: "text-chart-3",
    bgColor: "bg-chart-3/10 hover:bg-chart-3/20",
  },
  administrador: {
    label: "Administrador",
    description: "Acceder al panel de administración del sistema",
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    color: "text-chart-4",
    bgColor: "bg-chart-4/10 hover:bg-chart-4/20",
  },
}

export function RoleSelectionModal({ roles, userName, onSelectRole, onClose }: RoleSelectionModalProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-balance">Bienvenido, {userName}</DialogTitle>
          <DialogDescription className="text-balance">
            Tiene múltiples perfiles. Seleccione el modo en el que desea ingresar al sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 mt-4">
          {roles.map((role) => {
            const config = roleConfig[role]
            return (
              <button
                key={role}
                onClick={() => onSelectRole(role)}
                className={`w-full flex items-start gap-4 p-4 rounded-lg border border-border transition-all ${config.bgColor}`}
              >
                <div className={`flex-shrink-0 ${config.color}`}>{config.icon}</div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-foreground mb-1">{config.label}</h3>
                  <p className="text-sm text-muted-foreground text-pretty">{config.description}</p>
                </div>
                <svg
                  className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <Button variant="ghost" onClick={onClose} className="w-full text-muted-foreground">
            Cancelar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
