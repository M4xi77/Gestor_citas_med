// src/components/admin/create-doctor-modal.tsx
"use client";

import type React from "react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/trpc/react";

interface CreateDoctorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const initialState = {
  rut: "",
  nombres: "",
  apellidos: "",
  email: "",
  password: "",
  celular: "",
  numero_registro: "",
  modo_atencion: "",
};

export function CreateDoctorModal({ open, onOpenChange }: CreateDoctorModalProps) {
  const [formData, setFormData] = useState(initialState);
  const [serverError, setServerError] = useState<string | null>(null);

  // Hook de mutación de tRPC
  const utils = api.useUtils();
  const { mutate: createDoctor, isPending } = api.medico.create.useMutation({
    onSuccess: () => {
      alert("Médico creado exitosamente");
      setFormData(initialState);
      setServerError(null);
      onOpenChange(false);
      // Invalida la query para refrescar la lista de médicos
      utils.medico.getAll.invalidate();
    },
    onError: (error) => {
      setServerError(error.message);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    // Transformar datos antes de enviar
    const dataToSend = {
      rut: formData.rut,
      nombres: formData.nombres,
      apellidos: formData.apellidos,
      email: formData.email,
      password: formData.password,
      celular: formData.celular || undefined,
      numero_registro: formData.numero_registro
        ? parseInt(formData.numero_registro, 10)
        : undefined,
      modo_atencion: formData.modo_atencion
        ? (formData.modo_atencion as "Fonasa" | "Isapre" | "Particular" | "Fonasa_e_Isapre")
        : undefined,
    };

    createDoctor(dataToSend);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white text-gray-900">
        <DialogHeader>
          <DialogTitle className="text-gray-900">Crear Nuevo Médico</DialogTitle>
          <DialogDescription className="text-gray-600">
            Completa los datos del médico. Se aplicarán validaciones de RUT y contraseña.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rut" className="text-gray-700">RUT *</Label>
              <Input
                id="rut"
                placeholder="12.345.678-9"
                value={formData.rut}
                onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numero_registro" className="text-gray-700">Número de Registro</Label>
              <Input
                id="numero_registro"
                type="number"
                placeholder="12345"
                value={formData.numero_registro}
                onChange={(e) =>
                  setFormData({ ...formData, numero_registro: e.target.value })
                }
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombres" className="text-gray-700">Nombres *</Label>
              <Input
                id="nombres"
                placeholder="Juan Carlos"
                value={formData.nombres}
                onChange={(e) =>
                  setFormData({ ...formData, nombres: e.target.value })
                }
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apellidos" className="text-gray-700">Apellidos *</Label>
              <Input
                id="apellidos"
                placeholder="González Pérez"
                value={formData.apellidos}
                onChange={(e) =>
                  setFormData({ ...formData, apellidos: e.target.value })
                }
                required
                className="bg-white text-gray-900 border-gray-300"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="doctor@ejemplo.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              className="bg-white text-gray-900 border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700">Contraseña *</Label>
            <Input
              id="password"
              type="password"
              placeholder="8-16 caracteres, alfanumérica"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              className="bg-white text-gray-900 border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="celular" className="text-gray-700">Celular</Label>
            <Input
              id="celular"
              placeholder="+56912345678"
              value={formData.celular}
              onChange={(e) =>
                setFormData({ ...formData, celular: e.target.value })
              }
              className="bg-white text-gray-900 border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="modo_atencion" className="text-gray-700">Modo de Atención</Label>
            <Select
              value={formData.modo_atencion}
              onValueChange={(value) =>
                setFormData({ ...formData, modo_atencion: value })
              }
            >
              <SelectTrigger className="bg-white text-gray-900 border-gray-300">
                <SelectValue placeholder="Selecciona el modo de atención" />
              </SelectTrigger>
              <SelectContent className="bg-white text-gray-900">
                <SelectItem value="Fonasa">Fonasa</SelectItem>
                <SelectItem value="Isapre">Isapre</SelectItem>
                <SelectItem value="Particular">Particular</SelectItem>
                <SelectItem value="Fonasa_e_Isapre">Fonasa e Isapre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {serverError && (
            <div className="rounded-md bg-red-100 p-3 text-sm text-red-800 border border-red-200">
              {serverError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creando..." : "Crear Médico"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}