import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener notificaciones del donante
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener donante_id
    const donorResult = await query`
      SELECT donante_id FROM donante WHERE usuario_id = ${user.usuario_id} LIMIT 1
    `

    if (donorResult.length === 0) {
      return NextResponse.json({ error: "Donante no encontrado" }, { status: 404 })
    }

    const { donante_id } = donorResult[0]

    // Obtener notificaciones
    const notifications = await query`
      SELECT 
        n.notificacion_id,
        n.leida,
        n.fecha_notificacion,
        a.alerta_id,
        a.titulo,
        a.descripcion,
        a.nivel_urgencia,
        a.provincia,
        ts.nombre as tipo_sangre,
        b.nombre as banco_nombre,
        b.direccion as banco_direccion,
        b.num_contacto as banco_telefono
      FROM notificacion_alerta n
      LEFT JOIN alerta a ON n.alerta_id = a.alerta_id
      LEFT JOIN tipo_sangre ts ON a.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN banco b ON a.banco_id = b.banco_id
      WHERE n.donante_id = ${donante_id}
        AND a.activo = true
      ORDER BY n.leida ASC, n.fecha_notificacion DESC
    `

    const unreadCount = notifications.filter((n) => !n.leida).length

    return NextResponse.json({
      notifications,
      unread_count: unreadCount,
    })
  } catch (error) {
    console.error("[v0] Error fetching notifications:", error)
    return NextResponse.json({ error: "Error al obtener notificaciones" }, { status: 500 })
  }
}

// Marcar notificación como leída
export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { notificacion_id } = body

    if (!notificacion_id) {
      return NextResponse.json({ error: "notificacion_id es requerido" }, { status: 400 })
    }

    await query`
      UPDATE notificacion_alerta
      SET leida = true
      WHERE notificacion_id = ${notificacion_id}
    `

    return NextResponse.json({
      success: true,
      message: "Notificación marcada como leída",
    })
  } catch (error) {
    console.error("[v0] Error updating notification:", error)
    return NextResponse.json({ error: "Error al actualizar notificación" }, { status: 500 })
  }
}
