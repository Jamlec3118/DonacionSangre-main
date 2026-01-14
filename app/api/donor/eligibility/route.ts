import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener información del donante
    const donorResult = await query`
      SELECT 
        d.donante_id,
        d.estatus_id as estado_donante,
        d.ultima_donacion as fecha_ultima_donacion,
        d.total_donaciones,
        ts.nombre as tipo_sangre,
        c.nombre as nombre_completo
      FROM donante d
      LEFT JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const donor = donorResult[0]

    // Calcular días desde última donación
    let daysSinceLastDonation = null
    let daysUntilEligible = null
    let isEligible = true
    let reason = "Elegible para donar"

    if (donor.fecha_ultima_donacion) {
      const lastDonation = new Date(donor.fecha_ultima_donacion)
      const today = new Date()
      daysSinceLastDonation = Math.floor((today.getTime() - lastDonation.getTime()) / (1000 * 60 * 60 * 24))

      // Calcular próxima fecha elegible (3 meses = 90 días)
      const nextEligibleDate = new Date(lastDonation)
      nextEligibleDate.setDate(nextEligibleDate.getDate() + 90)

      daysUntilEligible = Math.floor((nextEligibleDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      if (daysUntilEligible > 0) {
        isEligible = false
        reason = `Debe esperar ${daysUntilEligible} días más (3 meses desde última donación)`
      } else {
        daysUntilEligible = 0
      }
    }

    return NextResponse.json({
      donante_id: donor.donante_id,
      nombre: donor.nombre_completo,
      tipo_sangre: donor.tipo_sangre,
      estado: donor.estado_donante,
      elegible: isEligible,
      razon: reason,
      fecha_ultima_donacion: donor.fecha_ultima_donacion,
      total_donaciones: donor.total_donaciones || 0,
      dias_desde_ultima_donacion: daysSinceLastDonation,
      dias_hasta_elegible: daysUntilEligible,
    })
  } catch (error) {
    console.error("[v0] Error fetching donor eligibility:", error)
    return NextResponse.json({ error: "Error al obtener elegibilidad del donante" }, { status: 500 })
  }
}

// Actualizar estado de elegibilidad manualmente (para admin/staff)
export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { donante_id, estado_donante, razon_diferimiento, fecha_diferimiento } = body

    // Validar estado
    const validStates = ["candidato", "calificado", "diferido_temporal", "no_elegible"]
    if (!validStates.includes(estado_donante)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 })
    }

    // Calcular próxima fecha elegible si está diferido
    let proxima_fecha_elegible = null
    if (estado_donante === "diferido_temporal" && fecha_diferimiento) {
      const diferimiento = new Date(fecha_diferimiento)
      proxima_fecha_elegible = new Date(diferimiento)
      proxima_fecha_elegible.setMonth(proxima_fecha_elegible.getMonth() + 3)
    }

    await query`
      UPDATE donante
      SET 
        estado_donante = ${estado_donante},
        razon_diferimiento = ${razon_diferimiento || null},
        fecha_diferimiento = ${fecha_diferimiento || null},
        proxima_fecha_elegible = ${proxima_fecha_elegible}
      WHERE donante_id = ${donante_id}
    `

    return NextResponse.json({
      success: true,
      message: "Estado de elegibilidad actualizado",
    })
  } catch (error) {
    console.error("[v0] Error updating donor eligibility:", error)
    return NextResponse.json({ error: "Error al actualizar elegibilidad" }, { status: 500 })
  }
}
