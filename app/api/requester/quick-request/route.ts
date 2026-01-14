import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/session"

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { bloodType, quantity, patientName, patientAge, hospital, phone, urgency, description } = body

    console.log("[v0] Quick request data:", body)

    // Validate required fields
    if (!bloodType || !quantity || !patientName || !patientAge || !hospital || !phone) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    // Get blood type ID
    const bloodTypeResult = await sql`
      SELECT tipo_sangre_id 
      FROM tipo_sangre 
      WHERE nombre = ${bloodType}
    `

    if (bloodTypeResult.length === 0) {
      return NextResponse.json({ error: "Tipo de sangre inválido" }, { status: 400 })
    }

    const tipoSangreId = bloodTypeResult[0].tipo_sangre_id

    // Get or create "Pendiente" status
    let estatusResult = await sql`
      SELECT estatus_id 
      FROM estatus 
      WHERE LOWER(nombre) = 'pendiente'
    `

    if (estatusResult.length === 0) {
      // Create "Pendiente" status if it doesn't exist
      estatusResult = await sql`
        INSERT INTO estatus (nombre)
        VALUES ('Pendiente')
        RETURNING estatus_id
      `
    }

    const estatusId = estatusResult[0].estatus_id

    // Create or get patient
    const pacienteResult = await sql`
      SELECT paciente_id 
      FROM paciente 
      WHERE nombre = ${patientName} 
        AND edad = ${patientAge}
        AND hospital = ${hospital}
      LIMIT 1
    `

    let pacienteId: number

    if (pacienteResult.length === 0) {
      // Create new patient
      const newPatient = await sql`
        INSERT INTO paciente (
          nombre, 
          edad, 
          hospital, 
          num_contacto, 
          tipo_sangre_id
        )
        VALUES (
          ${patientName},
          ${patientAge},
          ${hospital},
          ${phone},
          ${tipoSangreId}
        )
        RETURNING paciente_id
      `
      pacienteId = newPatient[0].paciente_id
    } else {
      pacienteId = pacienteResult[0].paciente_id
    }

    // Create blood request
    const solicitudResult = await sql`
      INSERT INTO solicitud_sangre (
        paciente_id,
        tipo_sangre_id,
        cantidad_requerida,
        estatus_id,
        fecha_solicitud,
        fecha_requerida,
        usuario_creador,
        nivel_urgencia,
        hospital,
        telefono_contacto,
        notas
      )
      VALUES (
        ${pacienteId},
        ${tipoSangreId},
        ${quantity},
        ${estatusId},
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '7 days',
        ${session.usuario_id.toString()},
        ${urgency || "routine"},
        ${hospital},
        ${phone},
        ${description || "Solicitud rápida desde búsqueda de inventario"}
      )
      RETURNING solicitud_id
    `

    const solicitudId = solicitudResult[0].solicitud_id

    console.log("[v0] Created blood request:", solicitudId)

    // Create appointment linked to the request
    const citaResult = await sql`
      INSERT INTO cita_donacion (
        donante_id,
        banco_id,
        fecha_hora,
        estado_cita,
        notas,
        tipo_producto_id
      )
      VALUES (
        NULL,
        1,
        CURRENT_TIMESTAMP + INTERVAL '1 day',
        'programada',
        ${`Solicitud rápida - Paciente: ${patientName}, ${quantity} unidad(es) de ${bloodType}, Urgencia: ${urgency}`},
        1
      )
      RETURNING cita_id
    `

    const citaId = citaResult[0].cita_id

    console.log("[v0] Created appointment:", citaId)

    // Link the appointment to the blood request by updating the solicitud_sangre
    await sql`
      UPDATE solicitud_sangre
      SET fecha_cita = CURRENT_TIMESTAMP + INTERVAL '1 day',
          lugar_cita = ${hospital}
      WHERE solicitud_id = ${solicitudId}
    `

    return NextResponse.json({
      success: true,
      solicitudId,
      citaId,
      message: "Solicitud enviada exitosamente. El operador la revisará pronto.",
    })
  } catch (error) {
    console.error("[v0] Quick request error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
