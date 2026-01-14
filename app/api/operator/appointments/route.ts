import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Fetching appointments from both donation and blood requests")

    const donationAppointments = await sql`
      SELECT 
        sd.solicitud_donacion_id as cita_id,
        sd.fecha_cita as fecha,
        sd.estatus as estado,
        sd.notas,
        d.donante_id,
        c.nombre as nombre,
        c.num_contacto,
        ts.nombre as tipo_sangre,
        u.nombre_usuario,
        'donacion' as tipo_cita
      FROM solicitud_donacion sd
      JOIN donante d ON sd.donante_id = d.donante_id
      JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN usuarios u ON d.usuario_id = u.usuario_id
      WHERE sd.estatus = 'aprobada' 
        AND sd.fecha_cita IS NOT NULL
      ORDER BY sd.fecha_cita ASC
    `

    const deliveryAppointments = await sql`
      SELECT 
        s.solicitud_id as cita_id,
        s.fecha_cita as fecha,
        e.nombre as estado,
        COALESCE(s.notas, s.lugar_cita) as notas,
        s.paciente_id,
        p.nombre as nombre,
        p.num_contacto,
        ts.nombre as tipo_sangre,
        s.cantidad_requerida,
        s.nivel_urgencia as urgencia,
        'entrega' as tipo_cita
      FROM solicitud_sangre s
      JOIN estatus e ON s.estatus_id = e.estatus_id
      JOIN paciente p ON s.paciente_id = p.paciente_id
      LEFT JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      WHERE LOWER(e.nombre) = 'aprobada'
        AND s.fecha_cita IS NOT NULL
      ORDER BY s.fecha_cita ASC
    `

    const allAppointments = [...donationAppointments, ...deliveryAppointments].sort(
      (a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime(),
    )

    console.log("[v0] Found appointments:", allAppointments.length)
    console.log("[v0]   - Donation appointments:", donationAppointments.length)
    console.log("[v0]   - Delivery appointments:", deliveryAppointments.length)

    if (allAppointments.length > 0) {
      console.log("[v0] Sample appointment:", allAppointments[0])
    }

    return NextResponse.json(allAppointments)
  } catch (error) {
    console.error("[v0] Error fetching appointments:", error)
    return NextResponse.json({ error: "Error al obtener citas" }, { status: 500 })
  }
}
