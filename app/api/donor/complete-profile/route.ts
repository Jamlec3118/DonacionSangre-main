import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { getSession } from "@/lib/session"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { nombre, edad, tipo_sangre, num_contacto, num_identificacion, direccion } = body

    console.log("[v0] Complete profile request:", {
      nombre,
      edad,
      tipo_sangre,
      num_contacto,
      num_identificacion,
      direccion,
    })

    // Validate required fields
    if (!nombre || !edad || !tipo_sangre || !num_contacto || !num_identificacion || !direccion) {
      return NextResponse.json({ error: "Todos los campos son obligatorios" }, { status: 400 })
    }

    // Get tipo_sangre_id
    const tipoSangreResult = await sql`
      SELECT tipo_sangre_id FROM tipo_sangre WHERE nombre = ${tipo_sangre}
    `

    if (tipoSangreResult.length === 0) {
      return NextResponse.json({ error: "Tipo de sangre inválido" }, { status: 400 })
    }

    const tipo_sangre_id = tipoSangreResult[0].tipo_sangre_id

    const donanteResult = await sql`
      SELECT d.donante_id, d.candidato_id 
      FROM donante d
      WHERE d.usuario_id = ${session.usuario_id}
    `

    let donante_id: number
    let candidato_id: number

    if (donanteResult.length === 0) {
      console.log("[v0] No donante record found - creating new candidato and donante")

      // Get estatus_id for 'candidato'
      const estatusResult = await sql`
        SELECT estatus_id FROM estatus WHERE LOWER(nombre) = 'candidato' LIMIT 1
      `

      let estatus_id: number
      if (estatusResult.length === 0) {
        const newEstatusResult = await sql`
          INSERT INTO estatus (nombre) VALUES ('candidato') RETURNING estatus_id
        `
        estatus_id = newEstatusResult[0].estatus_id
        console.log("[v0] Created new estatus 'candidato' with id:", estatus_id)
      } else {
        estatus_id = estatusResult[0].estatus_id
      }

      // Create candidato record
      const candidatoResult = await sql`
        INSERT INTO candidato (
          nombre,
          edad,
          tipo_sangre_id,
          num_contacto,
          num_identificacion,
          estatus_id
        ) VALUES (
          ${nombre},
          ${edad},
          ${tipo_sangre_id},
          ${num_contacto},
          ${num_identificacion},
          ${estatus_id}
        )
        RETURNING candidato_id
      `

      candidato_id = candidatoResult[0].candidato_id
      console.log("[v0] Created candidato with id:", candidato_id)

      // Create donante record
      const newDonanteResult = await sql`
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
          ${session.usuario_id},
          ${estatus_id},
          'disponible',
          ${direccion},
          0,
          NOW()
        )
        RETURNING donante_id
      `

      donante_id = newDonanteResult[0].donante_id
      console.log("[v0] Created donante with id:", donante_id)
    } else {
      // Update existing records
      donante_id = donanteResult[0].donante_id
      candidato_id = donanteResult[0].candidato_id

      // Update candidato table
      await sql`
        UPDATE candidato
        SET nombre = ${nombre},
            edad = ${edad},
            tipo_sangre_id = ${tipo_sangre_id},
            num_contacto = ${num_contacto},
            num_identificacion = ${num_identificacion}
        WHERE candidato_id = ${candidato_id}
      `

      // Update donante table
      await sql`
        UPDATE donante
        SET ubicacion = ${direccion}
        WHERE donante_id = ${donante_id}
      `

      console.log("[v0] Updated existing profile for donante_id:", donante_id)
    }

    console.log("[v0] Profile completed successfully for donante_id:", donante_id)

    return NextResponse.json({
      success: true,
      message: "Perfil completado exitosamente",
    })
  } catch (error) {
    console.error("[v0] Error completing profile:", error)
    return NextResponse.json({ error: "Error al completar el perfil" }, { status: 500 })
  }
}
