"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import Link from "next/link"
import { PatientRegistrationModal } from "@/components/patient-registration-modal"


// Mock data - Replace with actual tRPC calls
const mockDoctors = [
  {
    id: BigInt(1),
    nombre: "Dr. Juan Pérez",
    especialidad: "Cardiología",
    descripcion: "Especialista en enfermedades cardiovasculares con 15 años de experiencia",
  },
  {
    id: BigInt(2),
    nombre: "Dra. María González",
    especialidad: "Pediatría",
    descripcion: "Experta en salud infantil y desarrollo pediátrico",
  },
  {
    id: BigInt(3),
    nombre: "Dr. Carlos Rodríguez",
    especialidad: "Medicina General",
    descripcion: "Atención médica integral para toda la familia",
  },
]

export default function AppointmentsPage() {
  const [selectedDoctor, setSelectedDoctor] = useState<(typeof mockDoctors)[0] | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [motivo, setMotivo] = useState("")
  const [step, setStep] = useState<"doctor" | "datetime" | "confirm">("doctor")
  const [showRegistrationModal, setShowRegistrationModal] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false) // TODO: Replace with actual auth check
  const [currentUserId, setCurrentUserId] = useState<bigint | null>(null)

  // Mock available time slots - Replace with tRPC getAvailableSlots
  const availableSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00", "15:30", "16:00"]

  const handleDoctorSelect = (doctor: (typeof mockDoctors)[0]) => {
    setSelectedDoctor(doctor)
    setStep("datetime")
  }

  const handleDateTimeConfirm = () => {
    if (selectedDate && selectedTime) {
      setStep("confirm")
    }
  }

  const handleBookAppointment = () => {
    if (!isAuthenticated) {
      console.log("[v0] User not authenticated, showing registration modal")
      setShowRegistrationModal(true)
      return
    }

    console.log("[v0] Booking appointment:", {
      medico_id: selectedDoctor?.id,
      paciente_id: currentUserId,
      fecha: selectedDate,
      hora: selectedTime,
      motivo,
    })
    // TODO: Implement tRPC bookAppointment mutation
    alert("Cita agendada exitosamente!")
  }

  const handleRegistrationSuccess = (userId: bigint) => {
    console.log("[v0] Registration successful, user ID:", userId)
    setCurrentUserId(userId)
    setIsAuthenticated(true)
    setShowRegistrationModal(false)

    // Proceed with booking appointment after successful registration
    console.log("[v0] Booking appointment after registration:", {
      medico_id: selectedDoctor?.id,
      paciente_id: userId,
      fecha: selectedDate,
      hora: selectedTime,
      motivo,
    })
    // TODO: Implement tRPC bookAppointment mutation
    alert("Registro exitoso! Tu cita ha sido agendada.")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/30">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <span className="text-xl font-semibold text-foreground">MediCare</span>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm">
              Iniciar Sesión
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 text-balance">Agendar Cita Médica</h1>
          <p className="text-muted-foreground text-lg text-pretty">
            Selecciona un médico, elige fecha y hora, y agenda tu cita en minutos
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === "doctor" ? "bg-primary text-primary-foreground" : "bg-primary/20 text-primary"
              }`}
            >
              1
            </div>
            <span className="text-sm font-medium text-foreground">Médico</span>
          </div>
          <div className="w-12 h-0.5 bg-border" />
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === "datetime" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              2
            </div>
            <span className="text-sm font-medium text-foreground">Fecha y Hora</span>
          </div>
          <div className="w-12 h-0.5 bg-border" />
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === "confirm" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              3
            </div>
            <span className="text-sm font-medium text-foreground">Confirmar</span>
          </div>
        </div>

        {/* Step 1: Select Doctor */}
        {step === "doctor" && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockDoctors.map((doctor) => (
              <Card
                key={doctor.id.toString()}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleDoctorSelect(doctor)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">{doctor.nombre}</h3>
                    <p className="text-sm text-primary font-medium mb-2">{doctor.especialidad}</p>
                    <p className="text-sm text-muted-foreground text-pretty">{doctor.descripcion}</p>
                  </div>
                </div>
                <Button className="w-full mt-4">Seleccionar</Button>
              </Card>
            ))}
          </div>
        )}

        {/* Step 2: Select Date and Time */}
        {step === "datetime" && selectedDoctor && (
          <div className="max-w-4xl mx-auto">
            <Card className="p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <Button variant="ghost" size="sm" onClick={() => setStep("doctor")}>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Cambiar médico
                </Button>
              </div>
              <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-lg">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{selectedDoctor.nombre}</h3>
                  <p className="text-sm text-primary">{selectedDoctor.especialidad}</p>
                </div>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Selecciona una fecha</h3>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                  disabled={(date) => date < new Date()}
                />
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Horarios disponibles</h3>
                {!selectedDate ? (
                  <p className="text-sm text-muted-foreground">
                    Selecciona una fecha para ver los horarios disponibles
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <Button
                        key={slot}
                        variant={selectedTime === slot ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedTime(slot)}
                        className="text-sm"
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {selectedDate && selectedTime && (
              <div className="mt-6 flex justify-end">
                <Button size="lg" onClick={handleDateTimeConfirm}>
                  Continuar
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Confirm Appointment */}
        {step === "confirm" && selectedDoctor && selectedDate && selectedTime && (
          <div className="max-w-2xl mx-auto">
            <Card className="p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">Confirmar Cita</h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Médico</p>
                    <p className="font-semibold text-foreground">{selectedDoctor.nombre}</p>
                    <p className="text-sm text-primary">{selectedDoctor.especialidad}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha y Hora</p>
                    <p className="font-semibold text-foreground">
                      {selectedDate.toLocaleDateString("es-ES", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-sm text-primary">{selectedTime}</p>
                  </div>
                </div>

                <div className="p-4 bg-secondary/50 rounded-lg">
                  <label htmlFor="motivo" className="block text-sm font-medium text-foreground mb-2">
                    Motivo de la consulta
                  </label>
                  <textarea
                    id="motivo"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Describe brevemente el motivo de tu consulta..."
                    className="w-full min-h-24 px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep("datetime")} className="flex-1">
                  Volver
                </Button>
                <Button onClick={handleBookAppointment} disabled={motivo.length < 5} className="flex-1">
                  Confirmar Cita
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>

      <PatientRegistrationModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        onRegisterSuccess={handleRegistrationSuccess}
      />
    </div>
  )
}
