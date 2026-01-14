import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres"
import { getUserFromToken } from "@/lib/session"

// POST - Crear solicitud de evaluación para candidato
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user || user.rol !== "donante") {
      console.log("[v0] Unauthorized - user:", user)
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Creating evaluation request for user:", user.nombre_usuario, "user_id:", user.usuario_id)

    // Verificar que el usuario tenga un registro de donante
    const donorResult = await sql`
      SELECT 
        d.donante_id,
        d.candidato_id,
        d.estatus_id,
        e.nombre as estado,
        c.nombre as nombre_completo
      FROM donante d
      LEFT JOIN candidato c ON d.candidato_id = c.candidato_id
      LEFT JOIN estatus e ON d.estatus_id = e.estatus_id
      WHERE d.usuario_id = ${user.usuario_id}
      LIMIT 1
    `

    console.log("[v0] Donor query result:", donorResult.rows)

    let donante_id: number

    if (donorResult.rows.length === 0) {
      console.log("[v0] No donor record found, creating candidate and donor records")

      // Obtener el estatus_id para 'candidato'
      const estatusResult = await sql`
        SELECT estatus_id FROM estatus WHERE nombre = 'candidato' LIMIT 1
      `
      const estatus_id = estatusResult.rows[0]?.estatus_id || 1

      // Obtener un tipo de sangre por defecto (O+)
      const tipoSangreResult = await sql`
        SELECT tipo_sangre_id FROM tipo_sangre WHERE nombre = 'O+' LIMIT 1
      `
      const tipo_sangre_id = tipoSangreResult.rows[0]?.tipo_sangre_id || 1

      // Crear registro de candidato
      const candidatoResult = await sql`
        INSERT INTO candidato (
          nombre,
          edad,
          tipo_sangre_id,
          num_contacto,
          num_identificacion,
          estatus_id
        ) VALUES (
          ${user.nombre_usuario},
          18,
          ${tipo_sangre_id},
          'Por completar',
          'TEMP-' || ${Date.now()},
          ${estatus_id}
        )
        RETURNING candidato_id
      `

      const candidato_id = candidatoResult.rows[0].candidato_id
      console.log("[v0] Candidato created with ID:", candidato_id)

      // Crear registro de donante vinculado al candidato
      const newDonorResult = await sql`
        INSERT INTO donante (
          candidato_id,
          usuario_id,
          estatus_id,
          disponibilidad,
          ubicacion,
          total_donaciones,
          fecha_registro
        ) VALUES (
          ${candidato_id},
          ${user.usuario_id},
          ${estatus_id},
          'disponible',
          'Por completar',
          0,
          NOW()
        )
        RETURNING donante_id
      `

      donante_id = newDonorResult.rows[0].donante_id
      console.log("[v0] Donante created with ID:", donante_id)
    } else {
      donante_id = donorResult.rows[0].donante_id
      console.log("[v0] Donor found with ID:", donante_id)
    }

    // Verificar si ya tiene una solicitud de evaluación pendiente
    const existingRequest = await sql`
      SELECT solicitud_donacion_id, estatus
      FROM solicitud_donacion
      WHERE donante_id = ${donante_id}
        AND estatus IN ('pendiente_evaluacion', 'evaluacion_agendada')
      LIMIT 1
    `

    console.log("[v0] Existing requests:", existingRequest.rows)

    if (existingRequest.rows.length > 0) {
      console.log("[v0] User already has pending evaluation request")
      return NextResponse.json(
        {
          error: "Ya tienes una solicitud de evaluación pendiente",
        },
        { status: 400 },
      )
    }

    // Crear solicitud de evaluación
    console.log("[v0] Creating new evaluation request for donante_id:", donante_id)
    const newRequest = await sql`
      INSERT INTO solicitud_donacion (
        donante_id,
        fecha_solicitud,
        estatus,
        notas
      ) VALUES (
        ${donante_id},
        NOW(),
        'pendiente_evaluacion',
        'Solicitud de evaluación para calificación como donante'
      )
      RETURNING solicitud_donacion_id, estatus
    `

    console.log("[v0] Evaluation request created successfully:", newRequest.rows[0])

    return NextResponse.json({
      success: true,
      message: "Solicitud de evaluación enviada exitosamente",
      solicitud_id: newRequest.rows[0].solicitud_donacion_id,
    })
  } catch (error) {
    console.error("[v0] Error creating evaluation request:", error)
    return NextResponse.json({ error: "Error al crear solicitud de evaluación" }, { status: 500 })
  }
}
