import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { query } from "@/lib/db"

// GET compatible blood requests for donor
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Get donor's blood type
    const donorResult = await query`
      SELECT c.tipo_sangre_id, ts.nombre as tipo_sangre
      FROM donante d
      JOIN candidato c ON d.candidato_id = c.candidato_id
      JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      WHERE d.usuario_id = ${session.usuario_id}`

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donorBloodType = donorResult[0].tipo_sangre

    // Get compatible requests
    const requestsResult = await query`
      SELECT 
        ss.solicitud_id,
        ss.fecha_solicitud,
        ss.fecha_requerida,
        ss.nivel_urgencia,
        p.nombre as paciente_nombre,
        p.hospital,
        ts.nombre as tipo_sangre_requerido,
        e.nombre as estatus,
        COALESCE(
          (SELECT COUNT(*) FROM postulacion_donante pd 
           WHERE pd.solicitud_id = ss.solicitud_id 
           AND pd.estado IN ('pendiente', 'aceptada')),
          0
        ) as postulaciones_activas
      FROM solicitud_sangre ss
      JOIN paciente p ON ss.paciente_id = p.paciente_id
      JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON ss.estatus_id = e.estatus_id
      WHERE e.nombre IN ('pendiente', 'activo')
      AND ss.fecha_requerida >= CURRENT_DATE
      ORDER BY 
        CASE ss.nivel_urgencia
          WHEN 'critica' THEN 1
          WHEN 'alta' THEN 2
          WHEN 'media' THEN 3
          ELSE 4
        END,
        ss.fecha_requerida ASC
      LIMIT 50`

    return NextResponse.json({ requests: requestsResult, donorBloodType })
  } catch (error) {
    console.error("Error fetching compatible requests:", error)
    return NextResponse.json({ error: "Error al obtener solicitudes" }, { status: 500 })
  }
}
