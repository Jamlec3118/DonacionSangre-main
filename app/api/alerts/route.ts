import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { getUserFromToken } from "@/lib/session"

// Obtener alertas activas
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const includeMatching = searchParams.get("includeMatching") === "true"

    let alerts

    if (user.rol === "donante" && includeMatching) {
      // Obtener tipo de sangre y provincia del donante
      const donorResult = await query`
        SELECT 
          c.tipo_sangre_id,
          ts.nombre as tipo_sangre,
          c.provincia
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

      // Obtener alertas que coincidan con el tipo de sangre y provincia del donante
      alerts = await query`
        SELECT 
          a.alerta_id,
          a.titulo,
          a.descripcion,
          a.nivel_urgencia,
          a.provincia,
          a.fecha_creacion,
          a.fecha_expiracion,
          a.activo,
          ts.nombre as tipo_sangre,
          b.nombre as banco_nombre,
          b.direccion as banco_direccion,
          b.num_contacto as banco_telefono,
          CASE 
            WHEN a.provincia = ${donor.provincia} THEN true
            ELSE false
          END as coincide_provincia,
          CASE 
            WHEN a.tipo_sangre_id = ${donor.tipo_sangre_id} THEN true
            ELSE false
          END as coincide_tipo_sangre
        FROM alerta a
        LEFT JOIN tipo_sangre ts ON a.tipo_sangre_id = ts.tipo_sangre_id
        LEFT JOIN banco b ON a.banco_id = b.banco_id
        WHERE a.activo = true
          AND (a.fecha_expiracion IS NULL OR a.fecha_expiracion > CURRENT_TIMESTAMP)
          AND (
            a.tipo_sangre_id = ${donor.tipo_sangre_id}
            OR a.provincia = ${donor.provincia}
          )
        ORDER BY 
          a.nivel_urgencia DESC,
          coincide_tipo_sangre DESC,
          coincide_provincia DESC,
          a.fecha_creacion DESC
      `
    } else {
      // Para staff/admin, obtener todas las alertas activas
      alerts = await query`
        SELECT 
          a.alerta_id,
          a.titulo,
          a.descripcion,
          a.nivel_urgencia,
          a.provincia,
          a.fecha_creacion,
          a.fecha_expiracion,
          a.activo,
          ts.nombre as tipo_sangre,
          b.nombre as banco_nombre,
          b.direccion as banco_direccion,
          b.num_contacto as banco_telefono
        FROM alerta a
        LEFT JOIN tipo_sangre ts ON a.tipo_sangre_id = ts.tipo_sangre_id
        LEFT JOIN banco b ON a.banco_id = b.banco_id
        WHERE a.activo = true
          AND (a.fecha_expiracion IS NULL OR a.fecha_expiracion > CURRENT_TIMESTAMP)
        ORDER BY a.nivel_urgencia DESC, a.fecha_creacion DESC
      `
    }

    return NextResponse.json({ alerts })
  } catch (error) {
    console.error("[v0] Error fetching alerts:", error)
    return NextResponse.json({ error: "Error al obtener alertas" }, { status: 500 })
  }
}

// Crear nueva alerta (solo staff/admin)
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || !["staff", "admin"].includes(user.rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { titulo, descripcion, tipo_sangre_id, provincia, nivel_urgencia, banco_id, fecha_expiracion } = body

    if (!titulo || !descripcion || !nivel_urgencia) {
      return NextResponse.json(
        {
          error: "titulo, descripcion y nivel_urgencia son requeridos",
        },
        { status: 400 },
      )
    }

    const result = await query`
      INSERT INTO alerta (
        titulo,
        descripcion,
        tipo_sangre_id,
        provincia,
        nivel_urgencia,
        banco_id,
        fecha_expiracion,
        activo
      ) VALUES (
        ${titulo},
        ${descripcion},
        ${tipo_sangre_id || null},
        ${provincia || null},
        ${nivel_urgencia},
        ${banco_id || null},
        ${fecha_expiracion || null},
        true
      )
      RETURNING alerta_id
    `

    // Notificar a donantes elegibles
    await notifyMatchingDonors(result[0].alerta_id, tipo_sangre_id, provincia)

    return NextResponse.json({
      success: true,
      alerta_id: result[0].alerta_id,
      message: "Alerta creada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error creating alert:", error)
    return NextResponse.json({ error: "Error al crear alerta" }, { status: 500 })
  }
}

// Función auxiliar para notificar donantes
async function notifyMatchingDonors(alerta_id: number, tipo_sangre_id: number | null, provincia: string | null) {
  try {
    // Obtener donantes elegibles que coincidan
    let matchingDonors

    if (tipo_sangre_id && provincia) {
      matchingDonors = await query`
        SELECT d.donante_id, d.usuario_id
        FROM donante d
        LEFT JOIN candidato c ON d.candidato_id = c.candidato_id
        WHERE d.estado_donante = 'calificado'
          AND d.tipo_sangre_id = ${tipo_sangre_id}
          AND c.provincia = ${provincia}
      `
    } else if (tipo_sangre_id) {
      matchingDonors = await query`
        SELECT d.donante_id, d.usuario_id
        FROM donante d
        WHERE d.estado_donante = 'calificado'
          AND d.tipo_sangre_id = ${tipo_sangre_id}
      `
    } else if (provincia) {
      matchingDonors = await query`
        SELECT d.donante_id, d.usuario_id
        FROM donante d
        LEFT JOIN candidato c ON d.candidato_id = c.candidato_id
        WHERE d.estado_donante = 'calificado'
          AND c.provincia = ${provincia}
      `
    } else {
      matchingDonors = await query`
        SELECT d.donante_id, d.usuario_id
        FROM donante d
        WHERE d.estado_donante = 'calificado'
      `
    }

    // Crear notificaciones para cada donante
    for (const donor of matchingDonors) {
      await query`
        INSERT INTO notificacion_alerta (alerta_id, donante_id, leida)
        VALUES (${alerta_id}, ${donor.donante_id}, false)
      `
    }

    console.log(`[v0] Notified ${matchingDonors.length} matching donors for alert ${alerta_id}`)
  } catch (error) {
    console.error("[v0] Error notifying donors:", error)
  }
}

// Actualizar alerta (desactivar, etc.)
export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || !["staff", "admin"].includes(user.rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { alerta_id, activo } = body

    if (!alerta_id) {
      return NextResponse.json({ error: "alerta_id es requerido" }, { status: 400 })
    }

    await query`
      UPDATE alerta
      SET activo = ${activo}
      WHERE alerta_id = ${alerta_id}
    `

    return NextResponse.json({
      success: true,
      message: "Alerta actualizada exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error updating alert:", error)
    return NextResponse.json({ error: "Error al actualizar alerta" }, { status: 500 })
  }
}
