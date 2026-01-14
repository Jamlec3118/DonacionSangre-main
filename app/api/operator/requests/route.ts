import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] Fetching blood requests for operator")

    const requests = await sql`
      SELECT 
        s.solicitud_id,
        s.fecha_solicitud,
        s.fecha_requerida,
        s.nivel_urgencia as urgencia,
        COALESCE(s.cantidad_requerida, 1) as cantidad_requerida,
        s.usuario_creador,
        e.nombre as estado,
        COALESCE(p.nombre, 'N/A') as paciente_nombre,
        COALESCE(p.hospital, 'N/A') as hospital,
        COALESCE(p.num_contacto, 'N/A') as contacto,
        COALESCE(ts.nombre, 'N/A') as tipo_sangre,
        COALESCE(sol.nombre, p.nombre, 'N/A') as solicitante_nombre,
        p.correo as paciente_correo_raw,
        sol.correo as solicitante_correo_raw,
        COALESCE(p.correo, sol.correo, 'No disponible') as solicitante_correo,
        COALESCE(sol.num_contacto, p.num_contacto, 'N/A') as solicitante_telefono
      FROM solicitud_sangre s
      JOIN estatus e ON s.estatus_id = e.estatus_id
      LEFT JOIN paciente p ON s.paciente_id = p.paciente_id
      LEFT JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN solicitante sol ON p.paciente_id = sol.paciente_id
      WHERE LOWER(e.nombre) IN ('pendiente', 'en_proceso', 'en proceso')
      ORDER BY 
        CASE s.nivel_urgencia
          WHEN 'critical' THEN 1
          WHEN 'urgent' THEN 2
          WHEN 'routine' THEN 3
          ELSE 4
        END,
        s.fecha_requerida ASC
      LIMIT 50
    `

    console.log("[v0] Found blood requests:", requests.length)
    if (requests.length > 0) {
      console.log("[v0] Sample request:", JSON.stringify(requests[0]))
      console.log("[v0] Email debugging for first request:")
      console.log("[v0]   - paciente_correo_raw:", requests[0].paciente_correo_raw)
      console.log("[v0]   - solicitante_correo_raw:", requests[0].solicitante_correo_raw)
      console.log("[v0]   - final solicitante_correo:", requests[0].solicitante_correo)

      const cleanedRequests = requests.map(({ paciente_correo_raw, solicitante_correo_raw, ...rest }) => rest)
      return NextResponse.json(cleanedRequests)
    }

    return NextResponse.json(requests)
  } catch (error) {
    console.error("[v0] Error fetching requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      console.log("[v0] PUT /api/operator/requests - No session found")
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    console.log("[v0] PUT /api/operator/requests - Request body:", JSON.stringify(body))

    const { solicitud_id, estatus_nombre, fecha_cita, lugar_cita, motivo_rechazo } = body

    if (!solicitud_id || !estatus_nombre) {
      console.log("[v0] Missing required fields:", { solicitud_id, estatus_nombre })
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    console.log("[v0] Looking up estatus_id for:", estatus_nombre)
    const estatusResult = await sql`
      SELECT estatus_id FROM estatus WHERE LOWER(nombre) = LOWER(${estatus_nombre})
    `

    let estatus_id
    if (estatusResult.length === 0) {
      console.log("[v0] Status not found, creating:", estatus_nombre)
      const newStatus = await sql`
        INSERT INTO estatus (nombre)
        VALUES (${estatus_nombre})
        RETURNING estatus_id
      `
      estatus_id = newStatus[0].estatus_id
      console.log("[v0] Created new status with id:", estatus_id)
    } else {
      estatus_id = estatusResult[0].estatus_id
      console.log("[v0] Found estatus_id:", estatus_id)
    }

    const updateResult = await sql`
      UPDATE solicitud_sangre
      SET estatus_id = ${estatus_id},
          fecha_cita = ${fecha_cita || null},
          lugar_cita = ${lugar_cita || null},
          notas = CASE 
                    WHEN ${motivo_rechazo}::text IS NOT NULL THEN 
                      'Motivo del rechazo: ' || ${motivo_rechazo}::text
                    WHEN ${fecha_cita}::text IS NOT NULL THEN 
                      COALESCE(notas, '') || E'\nCita agendada: ' || ${fecha_cita}::text || 
                      CASE WHEN ${lugar_cita}::text IS NOT NULL THEN ' en ' || ${lugar_cita}::text ELSE '' END
                    ELSE notas
                  END
      WHERE solicitud_id = ${solicitud_id}
      RETURNING solicitud_id, estatus_id
    `

    console.log("[v0] Update result:", JSON.stringify(updateResult))
    console.log("[v0] Blood request updated successfully")

    return NextResponse.json({
      success: true,
      message:
        estatus_nombre.toLowerCase() === "aprobada"
          ? "Solicitud aprobada y cita agendada exitosamente"
          : estatus_nombre.toLowerCase() === "rechazada"
            ? "Solicitud rechazada exitosamente"
            : "Solicitud actualizada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error updating request:", error)
    return NextResponse.json(
      {
        error: "Error al actualizar solicitud",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
