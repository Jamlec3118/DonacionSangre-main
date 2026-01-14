import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener historial de donaciones
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const donante_id = searchParams.get("donante_id")

    let donations

    if (user.rol === "donante") {
      // Obtener donante_id del usuario
      const donorResult = await query`
        SELECT donante_id FROM donante WHERE usuario_id = ${user.usuario_id} LIMIT 1
      `

      if (donorResult.length === 0) {
        return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
      }

      const donor_id = donorResult[0].donante_id

      donations = await query`
        SELECT 
          d.donacion_id,
          d.fecha,
          d.observaciones,
          d.resultado,
          b.nombre as banco_nombre,
          b.direccion as banco_direccion
        FROM donacion d
        LEFT JOIN banco b ON d.banco_id = b.banco_id
        WHERE d.donante_id = ${donor_id}
        ORDER BY d.fecha DESC
      `
    } else if (donante_id) {
      // Staff/Admin puede ver donaciones de un donante específico
      donations = await query`
        SELECT 
          d.donacion_id,
          d.fecha,
          d.observaciones,
          d.resultado,
          b.nombre as banco_nombre
        FROM donacion d
        LEFT JOIN banco b ON d.banco_id = b.banco_id
        WHERE d.donante_id = ${donante_id}
        ORDER BY d.fecha DESC
      `
    } else {
      // Staff/Admin puede ver todas las donaciones recientes
      donations = await query`
        SELECT 
          d.donacion_id,
          d.fecha,
          d.observaciones,
          d.resultado,
          don.donante_id,
          c.nombre as donante_nombre,
          ts.nombre as tipo_sangre,
          b.nombre as banco_nombre
        FROM donacion d
        LEFT JOIN donante don ON d.donante_id = don.donante_id
        LEFT JOIN candidato c ON don.candidato_id = c.candidato_id
        LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
        LEFT JOIN banco b ON d.banco_id = b.banco_id
        ORDER BY d.fecha DESC
        LIMIT 100
      `
    }

    return NextResponse.json({ donations })
  } catch (error) {
    console.error("[v0] Error fetching donations:", error)
    return NextResponse.json({ error: "Error al obtener donaciones" }, { status: 500 })
  }
}
