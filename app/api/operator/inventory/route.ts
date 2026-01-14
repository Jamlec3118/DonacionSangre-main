import { NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    // Ajusta este valor si "disponible" en tu DB NO es estatus_id=9
    // (en tu screenshot estabas usando 9 como disponible)
    const DISPONIBLE_ESTATUS_ID = 9

    const data = await sql`
      SELECT
        ts.nombre AS tipo_sangre,

        -- total unidades de ese tipo (incluye usadas/vencidas/etc)
        COUNT(u.unidad_id)::int AS cantidad,

        -- disponibles: estatus disponible + no usada + no vencida
        COUNT(u.unidad_id) FILTER (
          WHERE u.estatus_id = ${DISPONIBLE_ESTATUS_ID}
            AND u.fecha_usada IS NULL
            AND u.fecha_caducidad > NOW()
        )::int AS disponibles,

        -- vencidas: caducidad <= hoy (independiente del estatus)
        COUNT(u.unidad_id) FILTER (
          WHERE u.fecha_caducidad <= NOW()
        )::int AS vencidas,

        -- por vencer: (ej. próximos 7 días) SOLO si aún no está vencida
        COUNT(u.unidad_id) FILTER (
          WHERE u.fecha_caducidad > NOW()
            AND u.fecha_caducidad <= NOW() + INTERVAL '7 days'
            AND u.fecha_usada IS NULL
        )::int AS por_vencer,

        -- próxima caducidad disponible (la más cercana)
        MIN(u.fecha_caducidad) FILTER (
          WHERE u.estatus_id = ${DISPONIBLE_ESTATUS_ID}
            AND u.fecha_usada IS NULL
            AND u.fecha_caducidad > NOW()
        ) AS proxima_caducidad

      FROM tipo_sangre ts
      LEFT JOIN unidad_sangre u
        ON u.tipo_sangre_id = ts.tipo_sangre_id

      GROUP BY ts.tipo_sangre_id, ts.nombre
      ORDER BY ts.tipo_sangre_id;
    `

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Error fetching inventory:", error)
    return NextResponse.json(
      { error: "Error al cargar inventario", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
