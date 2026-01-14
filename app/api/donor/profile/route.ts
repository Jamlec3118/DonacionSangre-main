import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { query } from "@/lib/db"

// GET donor profile
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const result = await query`
      SELECT 
        d.donante_id,
        d.total_donaciones,
        d.primer_donacion,
        d.ultima_donacion,
        d.ubicacion,
        d.disponibilidad,
        c.nombre,
        c.num_identificacion,
        c.edad,
        c.num_contacto,
        c.coordenadas,
        ts.nombre as tipo_sangre,
        e.nombre as estatus
      FROM donante d
      JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE d.usuario_id = ${session.usuario_id}`

    if (result.length === 0) {
      return NextResponse.json({ error: "Perfil no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ profile: result[0] })
  } catch (error) {
    console.error("Error fetching donor profile:", error)
    return NextResponse.json({ error: "Error al obtener perfil" }, { status: 500 })
  }
}

// PUT update donor profile
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session || session.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { ubicacion, disponibilidad } = await request.json()

    console.log("[v0] Profile update request:", {
      usuario_id: session.usuario_id,
      ubicacion,
      disponibilidad,
    })

    const candidatoResult = await query`
      SELECT c.candidato_id FROM candidato c
      JOIN donante d ON c.candidato_id = d.candidato_id
      WHERE d.usuario_id = ${session.usuario_id}
      LIMIT 1
    `

    if (candidatoResult.length === 0) {
      return NextResponse.json({ error: "Perfil no encontrado" }, { status: 404 })
    }

    const candidato_id = candidatoResult[0].candidato_id

    // Contact information (nombre, num_identificacion, edad, num_contacto, tipo_sangre) cannot be updated
    await query`
      UPDATE donante 
      SET ubicacion = COALESCE(${ubicacion}, ubicacion),
          disponibilidad = COALESCE(${disponibilidad}, disponibilidad)
      WHERE candidato_id = ${candidato_id}
    `

    console.log("[v0] Profile updated successfully (only ubicacion and disponibilidad)")
    return NextResponse.json({ success: true, message: "Perfil actualizado correctamente" })
  } catch (error) {
    console.error("[v0] Error updating donor profile:", error)
    return NextResponse.json({ error: "Error al actualizar perfil" }, { status: 500 })
  }
}
