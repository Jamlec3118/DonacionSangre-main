import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    // Get pending appointments (citas programadas)
    const appointmentsResult = await sql`
      SELECT COUNT(*) as count
      FROM donacion d
      WHERE d.resultado IS NULL OR d.resultado = 'pendiente'
    `
    const pendingAppointments = Number(appointmentsResult[0]?.count || 0)

    // Get today's donations
    const todayResult = await sql`
      SELECT COUNT(*) as count
      FROM donacion d
      WHERE DATE(d.fecha) = CURRENT_DATE
      AND d.resultado = 'completada'
    `
    const todayDonations = Number(todayResult[0]?.count || 0)

    // Get total units in inventory
    const unitsResult = await sql`
      SELECT COUNT(*) as count
      FROM unidad_sangre u
      WHERE u.fecha_usada IS NULL
      AND u.fecha_caducidad > NOW()
    `
    const totalUnits = Number(unitsResult[0]?.count || 0)

    // Get expiring units (next 7 days)
    const expiringResult = await sql`
      SELECT COUNT(*) as count
      FROM unidad_sangre u
      WHERE u.fecha_usada IS NULL
      AND u.fecha_caducidad BETWEEN NOW() AND NOW() + INTERVAL '7 days'
    `
    const expiringUnits = Number(expiringResult[0]?.count || 0)

    // Get low stock items (less than 5 units per blood type)
    const lowStockResult = await sql`
      SELECT COUNT(DISTINCT u.tipo_sangre_id) as count
      FROM unidad_sangre u
      WHERE u.fecha_usada IS NULL
      AND u.fecha_caducidad > NOW()
      GROUP BY u.tipo_sangre_id
      HAVING COUNT(*) < 5
    `
    const lowStockItems = lowStockResult.length

    // Get pending requests
    const requestsResult = await sql`
      SELECT COUNT(*) as count
      FROM solicitud_sangre s
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE e.nombre IN ('pendiente', 'en_proceso')
    `
    const pendingRequests = Number(requestsResult[0]?.count || 0)

    return NextResponse.json({
      pendingAppointments,
      todayDonations,
      lowStockItems,
      pendingRequests,
      totalUnits,
      expiringUnits,
    })
  } catch (error) {
    console.error("[v0] Error fetching operator stats:", error)
    return NextResponse.json({ error: "Error al obtener estadísticas" }, { status: 500 })
  }
}
