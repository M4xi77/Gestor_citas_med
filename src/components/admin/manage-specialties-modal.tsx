"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2 } from "lucide-react"

interface CreateSpecialtiesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ManageSpecialtiesModal({ open, onOpenChange }: CreateSpecialtiesModalProps) {
  const [newSpecialty, setNewSpecialty] = useState("")

  // TODO: Conectar con especialidadRouter.getAll
  const [specialties, setSpecialties] = useState([
    { id: 1, nombre: "Cardiología" },
    { id: 2, nombre: "Pediatría" },
    { id: 3, nombre: "Dermatología" },
    { id: 4, nombre: "Neurología" },
  ])

  const handleCreate = () => {
    if (!newSpecialty.trim()) return

    // TODO: Conectar con especialidadRouter.create
    console.log("[v0] Creating specialty:", newSpecialty)

    setSpecialties([...specialties, { id: Date.now(), nombre: newSpecialty }])
    setNewSpecialty("")
  }

  const handleDelete = (id: number) => {
    // TODO: Conectar con especialidadRouter.delete
    console.log("[v0] Deleting specialty:", id)

    setSpecialties(specialties.filter((s) => s.id !== id))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Gestionar Especialidades</DialogTitle>
          <DialogDescription>Crea, edita o elimina especialidades médicas</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Create New Specialty */}
          <div className="space-y-2">
            <Label htmlFor="new-specialty">Nueva Especialidad</Label>
            <div className="flex gap-2">
              <Input
                id="new-specialty"
                placeholder="Ej: Oftalmología"
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
              <Button onClick={handleCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                Crear
              </Button>
            </div>
          </div>

          {/* List of Specialties */}
          <div className="space-y-2">
            <Label>Especialidades Existentes</Label>
            <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
              {specialties.map((specialty) => (
                <div key={specialty.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
                  <span className="font-medium">{specialty.nombre}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(specialty.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
