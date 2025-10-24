"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserX, UserCheck } from "lucide-react"

interface ManageUsersTableProps {
  userType: "doctor" | "patient"
}

export function ManageUsersTable({ userType }: ManageUsersTableProps) {
  // TODO: Conectar con medicoRouter.getAll o pacienteRouter.getAll
  const [users, setUsers] = useState([
    { id: 1, rut: "12.345.678-9", nombres: "Juan", apellidos: "Pérez", email: "juan@ejemplo.com", activo: true },
    { id: 2, rut: "98.765.432-1", nombres: "María", apellidos: "González", email: "maria@ejemplo.com", activo: true },
    { id: 3, rut: "11.222.333-4", nombres: "Pedro", apellidos: "Rodríguez", email: "pedro@ejemplo.com", activo: false },
  ])

  const handleToggleStatus = (userId: number, currentStatus: boolean) => {
    // TODO: Conectar con usuarioRouter.setActiveStatus
    console.log("[v0] Toggling user status:", userId, !currentStatus)

    setUsers(users.map((u) => (u.id === userId ? { ...u, activo: !currentStatus } : u)))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{userType === "doctor" ? "Gestión de Médicos" : "Gestión de Pacientes"}</CardTitle>
        <CardDescription>
          {userType === "doctor"
            ? "Administra el estado de los médicos registrados"
            : "Administra el estado de los pacientes registrados"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">RUT</th>
                <th className="text-left p-3 font-medium">Nombre</th>
                <th className="text-left p-3 font-medium">Email</th>
                <th className="text-left p-3 font-medium">Estado</th>
                <th className="text-left p-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b hover:bg-muted/50">
                  <td className="p-3">{user.rut}</td>
                  <td className="p-3">{`${user.nombres} ${user.apellidos}`}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">
                    <Badge variant={user.activo ? "default" : "secondary"}>{user.activo ? "Activo" : "Inactivo"}</Badge>
                  </td>
                  <td className="p-3">
                    <Button
                      variant={user.activo ? "destructive" : "default"}
                      size="sm"
                      onClick={() => handleToggleStatus(user.id, user.activo)}
                      className="gap-2"
                    >
                      {user.activo ? (
                        <>
                          <UserX className="h-4 w-4" />
                          Desactivar
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-4 w-4" />
                          Activar
                        </>
                      )}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
