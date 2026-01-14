import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInventory = searchParams.get("includeInventory") === "true"

    let bloodBanks

    if (includeInventory) {
      bloodBanks = await sql`
        SELECT 
          b.*,
          COUNT(u.unidad_id) as total_unidades,
          COUNT(CASE WHEN e.nombre = 'Disponible' THEN 1 END) as unidades_disponibles,
          COUNT(CASE WHEN u.fecha_caducidad <= CURRENT_DATE + INTERVAL '7 days' THEN 1 END) as por_vencer
        FROM banco b
        LEFT JOIN unidad_sangre u ON b.banco_id = u.banco_id
        LEFT JOIN estatus e ON u.estatus_id = e.estatus_id
        GROUP BY b.banco_id, b.nombre, b.tipo, b.direccion, b.provincia, b.num_contacto, b.correo, b.horario
        ORDER BY b.nombre
      `
    } else {
      bloodBanks = await sql`
        SELECT banco_id, rnc, nombre, tipo, direccion, provincia, 
               coordenadas, num_contacto, url, correo, horario
        FROM banco
        ORDER BY nombre
      `
    }

    return NextResponse.json(bloodBanks)
  } catch (error) {
    console.error("Error fetching blood banks:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
