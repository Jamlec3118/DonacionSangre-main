import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener consentimientos del donante
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${user.usuario_id} LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { donante_id } = donorResult[0]

    // Obtener consentimientos
    const consents = await query`
      SELECT 
        consentimiento_id,
        tipo_consentimiento,
        aceptado,
        fecha_consentimiento,
        ip_address,
        version_documento
      FROM consentimiento
      WHERE donante_id = ${donante_id}
      ORDER BY fecha_consentimiento DESC
    `

    // Verificar si tiene todos los consentimientos requeridos
    const requiredConsents = ["terminos_condiciones", "privacidad_datos", "uso_sangre"]
    const acceptedConsents = consents.filter((c) => c.aceptado).map((c) => c.tipo_consentimiento)

    const allRequiredAccepted = requiredConsents.every((rc) => acceptedConsents.includes(rc))

    return NextResponse.json({
      consents,
      all_required_accepted: allRequiredAccepted,
      required_consents: requiredConsents,
    })
  } catch (error) {
    console.error("[v0] Error fetching consents:", error)
    return NextResponse.json({ error: "Error al obtener consentimientos" }, { status: 500 })
  }
}

// Registrar nuevo consentimiento
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${user.usuario_id} LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { donante_id } = donorResult[0]

    const body = await request.json()
    const { tipo_consentimiento, aceptado, version_documento } = body

    if (!tipo_consentimiento || aceptado === undefined) {
      return NextResponse.json(
        {
          error: "tipo_consentimiento y aceptado son requeridos",
        },
        { status: 400 },
      )
    }

    // Obtener IP del request
    const ip_address = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"

    // Registrar consentimiento
    const result = await query`
      INSERT INTO consentimiento (
        donante_id,
        tipo_consentimiento,
        aceptado,
        ip_address,
        version_documento
      ) VALUES (
        ${donante_id},
        ${tipo_consentimiento},
        ${aceptado},
        ${ip_address},
        ${version_documento || "1.0"}
      )
      RETURNING consentimiento_id, fecha_consentimiento
    `

    return NextResponse.json({
      success: true,
      consentimiento_id: result[0].consentimiento_id,
      fecha_consentimiento: result[0].fecha_consentimiento,
      message: "Consentimiento registrado exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error creating consent:", error)
    return NextResponse.json({ error: "Error al registrar consentimiento" }, { status: 500 })
  }
}
