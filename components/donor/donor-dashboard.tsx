"use client"

import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, Clock, Droplet, CheckCircle, XCircle, AlertCircle, Shield, Send, Beaker } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { ContactInfoForm } from "./contact-info-form"

interface DonorProfile {
  donante_id: number
  nombre: string
  tipo_sangre: string
  estatus: string
  ultima_donacion: string | null
  proxima_fecha_elegible: string | null
  total_donaciones: number
  num_contacto: string
  ciudad: string
  ubicacion: string
  num_identificacion: string
}

interface DonationRecord {
  donacion_id: number
  fecha: string
  banco_nombre: string
  volumen_ml?: number
  notas?: string
  reacciones_adversas?: boolean
}

interface EligibilityCheckResponse {
  status: string
  message: string
  canDonate: boolean
  nextEligibleDate?: string
  daysRemaining?: number
  tipo_sangre?: string
  total_donaciones?: number
  justQualified?: boolean
  testsCompleted?: number
  testsRequired?: number
  requiresProfile?: boolean
}

export function DonorDashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<DonorProfile | null>(null)
  const [history, setHistory] = useState<DonationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [requestingEvaluation, setRequestingEvaluation] = useState(false)
  const [evaluationRequested, setEvaluationRequested] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)
  const [submittingRequest, setSubmittingRequest] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [needsBloodEvaluation, setNeedsBloodEvaluation] = useState(false)
  const [bloodEvaluationRequested, setBloodEvaluationRequested] = useState(false)
  const [requestingBloodEvaluation, setRequestingBloodEvaluation] = useState(false)
  const [needsContactInfo, setNeedsContactInfo] = useState(false)

  useEffect(() => {
    fetchDonorData()
  }, [])

  const fetchDonorData = async () => {
    try {
      const token = localStorage.getItem("auth_token")

      // Fetch profile
      const profileRes = await fetch("/api/donor/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (profileRes.status === 404) {
        console.log("[v0] No profile found - new user needs to complete contact info")
        setNeedsContactInfo(true)
        setLoading(false)
        return
      }

      if (profileRes.ok) {
        const data = await profileRes.json()
        setProfile(data.profile)
        console.log("[v0] Profile loaded:", data.profile)
        console.log("[v0] Profile estatus:", data.profile.estatus)

        const hasIncompleteInfo =
          data.profile.ubicacion === "Por completar" ||
          data.profile.num_contacto === "Por completar" ||
          data.profile.num_identificacion?.startsWith("TEMP-")

        if (hasIncompleteInfo) {
          console.log("[v0] Contact info incomplete - showing form")
          setNeedsContactInfo(true)
          setLoading(false)
          return
        }

        if (data.profile.estatus === "donante_calificado" || data.profile.estatus === "calificado") {
          setHasChecked(true)
          console.log("[v0] User already qualified - hasChecked set to true")
        } else {
          console.log("[v0] User NOT qualified - estatus:", data.profile.estatus)
        }

        const evalRes = await fetch("/api/donor/evaluation-status", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (evalRes.ok) {
          const evalData = await evalRes.json()
          console.log("[v0] Evaluation status:", evalData)
          if (evalData.hasPendingEvaluation) {
            setEvaluationRequested(true)
            setHasChecked(true)
            console.log("[v0] User has pending evaluation - evaluationRequested set to true")
          }
        }

        const bloodEvalRes = await fetch("/api/donor/blood-evaluation-status", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (bloodEvalRes.ok) {
          const bloodEvalData = await bloodEvalRes.json()
          console.log("[v0] Blood evaluation status:", bloodEvalData)
          setNeedsBloodEvaluation(bloodEvalData.needsBloodEvaluation)
          setBloodEvaluationRequested(bloodEvalData.hasPendingBloodEvaluation)
        }
      }

      const historyRes = await fetch("/api/donations", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (historyRes.ok) {
        const data = await historyRes.json()
        setHistory(data.donations || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching donor data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRequestEvaluation = async () => {
    console.log("[v0] handleRequestEvaluation called - button clicked!")
    setRequestingEvaluation(true)
    try {
      const token = localStorage.getItem("auth_token")
      console.log("[v0] Token exists:", !!token)
      console.log("[v0] Making POST request to /api/donor/request-evaluation")

      const response = await fetch("/api/donor/request-evaluation", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response ok:", response.ok)

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Evaluation request result:", data)
        setEvaluationRequested(true)
        setHasChecked(true)
      } else {
        const errorData = await response.json()
        console.error("[v0] Error response:", errorData)
        alert(errorData.error || "Error al enviar solicitud de evaluación")
      }
    } catch (error) {
      console.error("[v0] Error requesting evaluation:", error)
      alert("Error al enviar solicitud de evaluación")
    } finally {
      setRequestingEvaluation(false)
      console.log("[v0] handleRequestEvaluation completed")
    }
  }

  const handleRequestBloodEvaluation = async () => {
    console.log("[v0] handleRequestBloodEvaluation called")
    setRequestingBloodEvaluation(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/request-blood-evaluation", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Blood evaluation request result:", data)
        setBloodEvaluationRequested(true)
      } else {
        const errorData = await response.json()
        console.error("[v0] Error response:", errorData)
        alert(errorData.error || "Error al enviar solicitud de evaluación de sangre")
      }
    } catch (error) {
      console.error("[v0] Error requesting blood evaluation:", error)
      alert("Error al enviar solicitud de evaluación de sangre")
    } finally {
      setRequestingBloodEvaluation(false)
    }
  }

  const handleSubmitDonationRequest = async () => {
    setSubmittingRequest(true)
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/donor/requests", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        setRequestSubmitted(true)
        setTimeout(() => setRequestSubmitted(false), 5000)
      } else {
        console.error("[v0] Error submitting donation request")
      }
    } catch (error) {
      console.error("[v0] Error submitting donation request:", error)
    } finally {
      setSubmittingRequest(false)
    }
  }

  const handleContactInfoComplete = () => {
    setNeedsContactInfo(false)
    fetchDonorData()
  }

  const getEligibilityStatus = () => {
    if (!profile)
      return { status: "unknown", message: "Cargando...", icon: AlertCircle, color: "text-muted-foreground" }

    if (profile.estatus === "donante_calificado" || profile.estatus === "calificado") {
      return {
        status: "elegible",
        message: "Elegible para donar",
        icon: CheckCircle,
        color: "text-green-500",
      }
    }

    if (profile.estatus === "candidato") {
      return {
        status: "candidato",
        message: "Candidato - Esperando evaluación",
        icon: AlertCircle,
        color: "text-yellow-500",
      }
    }

    if (profile.estatus === "no_elegible") {
      return {
        status: "no_elegible",
        message: "No elegible para donar",
        icon: XCircle,
        color: "text-red-500",
      }
    }

    if (profile.estatus === "diferido_temporal") {
      return {
        status: "diferido_temporal",
        message: "Diferido temporalmente",
        icon: AlertCircle,
        color: "text-orange-500",
      }
    }

    if (!profile.ultima_donacion) {
      return {
        status: "elegible",
        message: "Elegible para donar",
        icon: CheckCircle,
        color: "text-green-500",
      }
    }

    const lastDonation = new Date(profile.ultima_donacion)
    const nextEligible = new Date(lastDonation)
    nextEligible.setDate(nextEligible.getDate() + 90)
    const today = new Date()

    if (today >= nextEligible) {
      return {
        status: "elegible",
        message: "Elegible para donar",
        icon: CheckCircle,
        color: "text-green-500",
      }
    }

    const daysRemaining = Math.ceil((nextEligible.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return {
      status: "waiting",
      message: `Podrás donar en ${daysRemaining} días`,
      icon: Clock,
      color: "text-blue-500",
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Heart className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  if (needsContactInfo) {
    return <ContactInfoForm onComplete={handleContactInfoComplete} />
  }

  const eligibility = getEligibilityStatus()
  const EligibilityIcon = eligibility.icon
  const canDonate = profile?.estatus === "donante_calificado" || profile?.estatus === "calificado"
  const isQualified = canDonate

  console.log(
    "[v0] Render state - hasChecked:",
    hasChecked,
    "canDonate:",
    canDonate,
    "isQualified:",
    isQualified,
    "evaluationRequested:",
    evaluationRequested,
    "needsBloodEvaluation:",
    needsBloodEvaluation,
    "bloodEvaluationRequested:",
    bloodEvaluationRequested,
  )
  console.log("[v0] Show evaluation button?", !hasChecked && !isQualified)

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Bienvenido, {profile?.nombre || user?.nombre_usuario}</h1>
        <p className="text-muted-foreground">Panel de Donante</p>
      </div>

      <div className="space-y-6">
        {process.env.NODE_ENV === "development" && (
          <Card className="border-blue-500/50 bg-blue-500/5">
            <CardHeader>
              <CardTitle className="text-sm">Debug Info (solo en desarrollo)</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-1">
              <p>Estado: {profile?.estatus || "N/A"}</p>
              <p>hasChecked: {hasChecked ? "true" : "false"}</p>
              <p>isQualified: {isQualified ? "true" : "false"}</p>
              <p>evaluationRequested: {evaluationRequested ? "true" : "false"}</p>
              <p>needsBloodEvaluation: {needsBloodEvaluation ? "true" : "false"}</p>
              <p>bloodEvaluationRequested: {bloodEvaluationRequested ? "true" : "false"}</p>
              <p>Mostrar botón evaluación: {!hasChecked && !isQualified ? "SÍ" : "NO"}</p>
            </CardContent>
          </Card>
        )}

        {!hasChecked && !isQualified && !needsBloodEvaluation && (
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Solicitar Evaluación para Donar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Para poder donar sangre, primero debes solicitar una evaluación. Un operador del banco de sangre
                revisará tu solicitud, agendará una cita para evaluarte, y determinará si eres elegible para donar.
              </p>
              <Button onClick={handleRequestEvaluation} disabled={requestingEvaluation} size="lg" className="w-full">
                {requestingEvaluation ? (
                  <>
                    <Clock className="h-5 w-5 mr-2 animate-spin" />
                    Enviando solicitud...
                  </>
                ) : (
                  <>
                    <Shield className="h-5 w-5 mr-2" />
                    Solicitar Evaluación
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {evaluationRequested && !isQualified && !needsBloodEvaluation && (
          <Card className="border-yellow-500/50 bg-yellow-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                Solicitud de Evaluación Enviada
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div>
                  <p className="font-medium text-lg">Tu solicitud está siendo revisada</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Un operador del banco de sangre revisará tu solicitud y te contactará para agendar una cita de
                    evaluación. Una vez aprobado, podrás solicitar evaluación de sangre.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {needsBloodEvaluation && !bloodEvaluationRequested && (
          <Card className="border-purple-500/50 bg-purple-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Beaker className="h-5 w-5 text-purple-600" />
                Solicitar Evaluación de Sangre
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium text-lg">¡Felicidades! Has sido aprobado como candidato</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Ahora debes solicitar una evaluación de tu sangre. Un operador agendará una cita para realizar las
                    pruebas necesarias y determinar si tu sangre es apta para donación.
                  </p>
                </div>
              </div>
              <Button
                onClick={handleRequestBloodEvaluation}
                disabled={requestingBloodEvaluation}
                size="lg"
                className="w-full"
              >
                {requestingBloodEvaluation ? (
                  <>
                    <Clock className="h-5 w-5 mr-2 animate-spin" />
                    Enviando solicitud...
                  </>
                ) : (
                  <>
                    <Beaker className="h-5 w-5 mr-2" />
                    Solicitar Evaluación de Sangre
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {bloodEvaluationRequested && !isQualified && (
          <Card className="border-purple-500/50 bg-purple-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-purple-600" />
                Evaluación de Sangre Solicitada
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Beaker className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="font-medium text-lg">Tu solicitud de evaluación de sangre está siendo procesada</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Un operador del banco de sangre agendará una cita para realizar las pruebas de laboratorio
                    necesarias. Una vez aprobada tu sangre, podrás solicitar donar.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isQualified && (
          <Card className="border-green-500/50 bg-green-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Estado de Elegibilidad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium text-lg">Calificado para donar sangre</p>
                  <p className="text-sm text-green-600 font-medium mt-1">
                    ✓ Tu sangre ha sido aprobada - Puedes solicitar donar sangre
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-1 gap-4 max-w-sm mx-auto">
          <Card>
            <CardContent className="p-6 text-center">
              <Droplet className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-primary">{profile?.tipo_sangre || "N/A"}</div>
              <div className="text-sm text-muted-foreground">Tipo de Sangre</div>
            </CardContent>
          </Card>
        </div>

        {canDonate && (
          <Card>
            <CardHeader>
              <CardTitle>Solicitar Donación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Envía una solicitud de donación al banco de sangre. Un operador revisará tu solicitud y te contactará
                para agendar una cita.
              </p>
              {requestSubmitted ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <p className="font-medium">Solicitud enviada exitosamente</p>
                  </div>
                  <p className="text-sm text-green-600 mt-1">
                    El operador del banco de sangre revisará tu solicitud y te contactará pronto.
                  </p>
                </div>
              ) : (
                <Button className="w-full" size="lg" onClick={handleSubmitDonationRequest} disabled={submittingRequest}>
                  {submittingRequest ? (
                    <>
                      <Clock className="h-5 w-5 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      Enviar Solicitud de Donación
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {!canDonate && hasChecked && !evaluationRequested && !needsBloodEvaluation && (
          <Card className="opacity-60">
            <CardHeader>
              <CardTitle>Solicitar Donación</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full" size="lg" disabled>
                <Send className="h-5 w-5 mr-2" />
                No disponible - Debes ser aprobado primero
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Historial de Donaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No hay donaciones registradas</p>
            ) : (
              <div className="space-y-3">
                {history.map((record) => (
                  <div key={record.donacion_id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">
                        {new Date(record.fecha).toLocaleDateString("es-ES", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">{record.banco_nombre}</p>
                      {record.volumen_ml && (
                        <p className="text-sm text-muted-foreground mt-1">Volumen: {record.volumen_ml}ml</p>
                      )}
                      {record.notas && <p className="text-sm text-muted-foreground mt-1">{record.notas}</p>}
                    </div>
                    <Heart className="h-5 w-5 text-primary flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Información de Contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Teléfono:</p>
              <p className="font-medium">{profile?.num_contacto || "No especificado"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ciudad:</p>
              <p className="font-medium">{profile?.ciudad || "No especificada"}</p>
            </div>
            <Link href="/donor/profile">
              <Button variant="outline" className="w-full mt-4 bg-transparent">
                Editar Perfil
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
