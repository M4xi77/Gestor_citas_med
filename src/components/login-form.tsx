"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema, type LoginInput } from "@/lib/schemas"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function LoginForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rut: "", password: "" },
  })

  // --- MODIFICACIÓN AQUÍ ---
  const onSubmit = async (values: LoginInput) => {
    setServerError(null)
    const res = await signIn("credentials", {
      // 1. Quitamos 'redirect: false'. Dejamos que NextAuth maneje la redirección.
      rut: values.rut,
      password: values.password,
      // 2. Le decimos a dónde ir en caso de ÉXITO.
      callbackUrl: "/admin/dashboard", 
    })

    // 3. Si 'res.error' existe, significa que signIn falló ANTES de redirigir.
    //    Esto nos permite mostrar el error en el formulario.
    if (res?.error) {
      // 'res.error' contendrá el mensaje exacto de tu auth.ts
      // (ej: "Usuario no encontrado", "Esta cuenta ha sido desactivada")
      setServerError(res.error)
    }
    
    // 4. ¡Quitamos el 'else' y el 'router.replace()'!
    //    NextAuth se encarga de la redirección si el login es exitoso.
  }

  return (
    // ... (el resto de tu JSX del formulario se mantiene exactamente igual)
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* ... (tus Inputs y Labels) ... */}
      <div className="space-y-2">
        <Label htmlFor="rut">RUT</Label>
        <Input id="rut" type="text" {...form.register("rut")} placeholder="12.345.678-9" />
        {form.formState.errors.rut && (
          <p className="text-sm text-red-600">{form.formState.errors.rut.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" {...form.register("password")} />
        {form.formState.errors.password && (
          <p className="text-sm text-red-600">{form.formState.errors.password.message}</p>
        )}
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Ingresando..." : "Ingresar"}
      </Button>
    </form>
  )
}