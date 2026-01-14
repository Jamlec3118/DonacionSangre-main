import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sql } from "@/lib/db"

// Blood type compatibility matrix
const BLOOD_COMPATIBILITY: Record<string, string[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"], // Universal donor
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"], // Universal receiver (can only donate to AB+)
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Fetching alerts for donor:", session.usuario_id)

    // Get donor's blood type and donante_id
    const donorProfile = await sql`
      SELECT d.donante_id, c.tipo_sangre_id, ts.nombre as tipo_sangre_nombre
      FROM donante d
      JOIN candidato c ON d.candidato_id = c.candidato_id
      JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      WHERE d.usuario_id = ${session.usuario_id}
      LIMIT 1
    `

    if (donorProfile.length === 0) {
      return NextResponse.json({ error: "Perfil de donante no encontrado" }, { status: 404 })
    }

    const donorBloodType = donorProfile[0].tipo_sangre_nombre
    const donorId = donorProfile[0].donante_id
    console.log("[v0] Donor blood type:", donorBloodType)
    console.log("[v0] Donor ID:", donorId)

    // Get compatible blood types that this donor can donate to
    const compatibleTypes = BLOOD_COMPATIBILITY[donorBloodType] || []
    console.log("[v0] Compatible blood types:", compatibleTypes)

    if (compatibleTypes.length === 0) {
      return NextResponse.json({ alerts: [] })
    }

    const donorResponses = await sql`
      SELECT solicitud_donacion_id, notas, fecha_solicitud
      FROM solicitud_donacion
      WHERE donante_id = ${donorId}
        AND notas IS NOT NULL
    `

    console.log("[v0] Total donor responses found:", donorResponses.length)
    donorResponses.forEach((response) => {
      console.log("[v0] Response ID:", response.solicitud_donacion_id, "Notas:", response.notas)
    })

    // Extract solicitud_ids from notas field (format: "Respuesta a solicitud de sangre #36")
    const respondedSolicitudIds = new Set<number>()
    donorResponses.forEach((response) => {
      const match = response.notas?.match(/#(\d+)/)
      if (match) {
        const solicitudId = Number.parseInt(match[1])
        respondedSolicitudIds.add(solicitudId)
        console.log("[v0] Extracted solicitud_id from notas:", solicitudId)
      } else {
        console.log("[v0] No solicitud_id found in notas:", response.notas)
      }
    })

    console.log("[v0] Donor has already responded to solicitudes:", Array.from(respondedSolicitudIds))

    const allRequests = await sql`
      SELECT 
        s.solicitud_id,
        ts.nombre as tipo_sangre,
        s.cantidad_requerida,
        s.nivel_urgencia,
        s.hospital,
        s.fecha_requerida,
        s.fecha_solicitud,
        s.nombre_paciente,
        s.apellido_paciente,
        s.edad_paciente
      FROM solicitud_sangre s
      LEFT JOIN tipo_sangre ts ON s.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE LOWER(e.nombre) IN ('pendiente', 'activo', 'en proceso', 'searching')
        AND s.fecha_requerida >= CURRENT_DATE
      ORDER BY 
        CASE 
          WHEN LOWER(s.nivel_urgencia) = 'emergency' THEN 1
          WHEN LOWER(s.nivel_urgencia) = 'urgent' THEN 2
          WHEN LOWER(s.nivel_urgencia) = 'routine' THEN 3
          ELSE 4
        END,
        s.fecha_requerida ASC
    `

    console.log("[v0] Total active requests found:", allRequests.length)

    const compatibleAlerts = allRequests.filter((alert) => {
      const isCompatible = compatibleTypes.includes(alert.tipo_sangre)
      const hasResponded = respondedSolicitudIds.has(alert.solicitud_id)
      console.log(
        "[v0] Request",
        alert.solicitud_id,
        "type:",
        alert.tipo_sangre,
        "compatible:",
        isCompatible,
        "responded:",
        hasResponded,
      )
      return isCompatible && !hasResponded
    })

    console.log("[v0] Found", compatibleAlerts.length, "compatible alerts (excluding responded)")

    return NextResponse.json({ alerts: compatibleAlerts })
  } catch (error) {
    console.error("[v0] Error fetching alerts:", error)
    return NextResponse.json({ error: "Error al obtener alertas" }, { status: 500 })
  }
}
