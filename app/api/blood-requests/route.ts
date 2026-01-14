import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { z } from "zod"
import { getSession } from "@/lib/session"

const createRequestSchema = z.object({
  bloodType: z.string().min(1, "Tipo de sangre es requerido"),
  unitsRequested: z.number().int().positive().min(1).max(20),
  urgencyLevel: z.enum(["routine", "urgent", "emergency", "critical"]),
  requiredByDate: z.string(),
  medicalIndication: z.string().min(3, "La indicación médica debe tener al menos 3 caracteres"),
  specialRequirements: z.string().optional(),
  patientFirstName: z.string().optional(),
  patientLastName: z.string().optional(),
  patientBirthDate: z.string().optional(),
  patientAge: z.number().int().positive().optional(),
  patientGender: z.enum(["male", "female", "other"]).optional(),
  hospitalName: z.string().optional(),
  doctorName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
  notes: z.string().optional(),
  searchRadiusKm: z.number().int().positive().default(50),
})

const urgencyMapping = {
  routine: "Baja",
  urgent: "Media",
  emergency: "Alta",
  critical: "Crítica",
}

// Now using getSession directly in the route handlers

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const currentUserId = session.usuario_id
    console.log("[v0] Filtering requests for user:", currentUserId)

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const estatus = searchParams.get("estatus")

    const offset = (page - 1) * limit

    let whereClause = "WHERE 1=1"
    const params: any[] = []

    if (estatus) {
      whereClause += ` AND e.nombre = $${params.length + 1}`
      params.push(estatus)
    }

    // whereClause += " AND e.nombre != 'Cancelada'"

    const requests = await sql`
      SELECT 
        s.solicitud_id,
        s.fecha_solicitud,
        COALESCE(p.nombre, 'N/A') as paciente_nombre,
        COALESCE(p.num_identificacion, 'N/A') as paciente_cedula,
        COALESCE(ts.nombre, 'N/A') as tipo_sangre,
        COALESCE(p.hospital, 'N/A') as hospital,
        e.nombre as estatus,
        'Solicitante' as solicitante,
        COALESCE(s.cantidad_requerida, 1) as cantidad,
        COALESCE(s.nivel_urgencia, 'routine') as urgencia,
        COALESCE(p.diagnostico, 'Solicitud de sangre') as indicacion_medica,
        COALESCE(s.fecha_requerida, s.fecha_solicitud) as fecha_requerida,
        s.usuario_creador,
        s.notas
      FROM solicitud_sangre s
      LEFT JOIN paciente p ON s.paciente_id = p.paciente_id
      LEFT JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON s.estatus_id = e.estatus_id
      ${sql.unsafe(whereClause)}
      AND s.usuario_creador = ${currentUserId}
      AND s.usuario_creador IS NOT NULL
      AND s.usuario_creador != ''
      ORDER BY s.fecha_solicitud DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const totalResult = await sql`
      SELECT COUNT(*) as total
      FROM solicitud_sangre s
      LEFT JOIN paciente p ON s.paciente_id = p.paciente_id
      LEFT JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON s.estatus_id = e.estatus_id
      ${sql.unsafe(whereClause)}
      AND s.usuario_creador = ${currentUserId}
      AND s.usuario_creador IS NOT NULL
      AND s.usuario_creador != ''
    `

    const total = Number.parseInt(totalResult[0].total)

    console.log(`[v0] Found ${total} active requests for user ${currentUserId}`)

    const transformedRequests = requests.map((req: any) => {
      console.log(`[v0] Request ${req.solicitud_id} urgency: ${req.urgencia}`)

      let mappedStatus = "searching"
      const estatusLower = req.estatus.toLowerCase()
      if (estatusLower === "pendiente") mappedStatus = "pending"
      else if (estatusLower === "rechazada" || estatusLower === "cancelada") mappedStatus = "cancelled"

      return {
        id: req.solicitud_id.toString(),
        requestNumber: `SOL-${req.solicitud_id}`,
        bloodType: req.tipo_sangre,
        unitsRequested: req.cantidad,
        unitsFulfilled: 0,
        urgencyLevel: req.urgencia,
        status: mappedStatus,
        requiredByDate: req.fecha_requerida,
        medicalIndication: req.indicacion_medica,
        patientFirstName: req.paciente_nombre !== "N/A" ? req.paciente_nombre : undefined,
        patientLastName: undefined,
        hospitalName: req.hospital !== "N/A" ? req.hospital : undefined,
        createdAt: req.fecha_solicitud,
        updatedAt: req.fecha_solicitud,
        urgencyDisplay: urgencyMapping[req.urgencia as keyof typeof urgencyMapping] || req.urgencia,
        statusDisplay: req.estatus,
        notas: req.notas,
      }
    })

    const urgentRequests = transformedRequests.filter((r) => ["emergency", "critical"].includes(r.urgencyLevel))
    console.log(`[v0] Urgent requests found: ${urgentRequests.length}`)

    return NextResponse.json({
      requests: transformedRequests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching blood requests:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const currentUserId = session.usuario_id
    console.log("[v0] Creating request for user:", currentUserId)

    const body = await request.json()
    console.log("[v0] Received request body:", body)
    console.log("[v0] Contact email received:", body.contactEmail)

    const validatedData = createRequestSchema.parse(body)
    console.log("[v0] Validated data:", validatedData)
    console.log("[v0] Urgency level to save:", validatedData.urgencyLevel)
    console.log("[v0] Validated contact email:", validatedData.contactEmail)
    console.log("[v0] Units requested:", validatedData.unitsRequested)

    const fechaRequerida = new Date(validatedData.requiredByDate)
    if (fechaRequerida <= new Date()) {
      return NextResponse.json({ error: "La fecha requerida debe ser en el futuro" }, { status: 400 })
    }

    console.log("[v0] User selected required date:", validatedData.requiredByDate)
    console.log("[v0] Parsed required date:", fechaRequerida)

    const tipoSangreResult = await sql`
      SELECT tipo_sangre_id FROM tipo_sangre WHERE nombre = ${validatedData.bloodType}
    `

    if (tipoSangreResult.length === 0) {
      return NextResponse.json({ error: "Tipo de sangre no válido" }, { status: 400 })
    }

    const tipoSangreId = tipoSangreResult[0].tipo_sangre_id
    console.log("[v0] Blood type ID:", tipoSangreId)

    let estatusPendiente = await sql`
      SELECT estatus_id FROM estatus WHERE nombre = 'Pendiente'
    `

    if (estatusPendiente.length === 0) {
      console.log("[v0] Creating 'Pendiente' status as it doesn't exist")
      estatusPendiente = await sql`
        INSERT INTO estatus (nombre) VALUES ('Pendiente')
        RETURNING estatus_id
      `
    }

    let pacienteId = null

    if (validatedData.patientFirstName) {
      const existingPatient = await sql`
        SELECT paciente_id FROM paciente 
        WHERE nombre = ${validatedData.patientFirstName} 
        AND num_contacto = ${validatedData.contactPhone || "N/A"}
        LIMIT 1
      `

      if (existingPatient.length > 0) {
        pacienteId = existingPatient[0].paciente_id
        console.log("[v0] Found existing patient:", pacienteId)
      } else {
        console.log("[v0] Creating new patient with email:", validatedData.contactEmail)

        const newPatient = await sql`
          INSERT INTO paciente (
            nombre, edad, hospital, tipo_sangre_id,
            num_contacto, diagnostico, num_identificacion, correo, fecha_nacimiento
          ) VALUES (
            ${validatedData.patientFirstName},
            ${validatedData.patientAge || null},
            ${validatedData.hospitalName || "N/A"},
            ${tipoSangreId},
            ${validatedData.contactPhone || "N/A"},
            ${validatedData.medicalIndication},
            'TEMP-' || ${Date.now()},
            ${validatedData.contactEmail || null},
            ${validatedData.patientBirthDate || null}
          )
          RETURNING paciente_id, correo
        `
        pacienteId = newPatient[0].paciente_id
        console.log("[v0] Created new patient:", pacienteId)
        console.log("[v0] Patient email saved as:", newPatient[0].correo)
        console.log("[v0] Patient birth date saved")
      }
    }

    try {
      await sql`ALTER TABLE solicitud_sangre ADD COLUMN IF NOT EXISTS usuario_creador VARCHAR(255)`
      console.log("[v0] Added usuario_creador column if it didn't exist")
    } catch (error) {
      console.log("[v0] Column usuario_creador might already exist:", error)
    }

    const newRequest = await sql`
      INSERT INTO solicitud_sangre (
        paciente_id, estatus_id, fecha_solicitud, fecha_requerida, usuario_creador, nivel_urgencia, cantidad_requerida, tipo_sangre_id
      ) VALUES (
        ${pacienteId}, ${estatusPendiente[0].estatus_id}, CURRENT_DATE, ${fechaRequerida}, ${currentUserId}, ${validatedData.urgencyLevel}, ${validatedData.unitsRequested}, ${tipoSangreId}
      )
      RETURNING solicitud_id, fecha_solicitud, fecha_requerida, cantidad_requerida
    `

    console.log("[v0] Created request:", newRequest[0])
    console.log("[v0] Saved with urgency level:", validatedData.urgencyLevel)
    console.log("[v0] Saved with units requested:", newRequest[0].cantidad_requerida)
    console.log("[v0] Request created on:", newRequest[0].fecha_solicitud)
    console.log("[v0] Required by date saved as:", newRequest[0].fecha_requerida)
    console.log("[v0] Saved with blood type ID:", tipoSangreId)

    return NextResponse.json(
      {
        message: "Solicitud de sangre creada exitosamente",
        request: {
          ...newRequest[0],
          request_number: `SOL-${newRequest[0].solicitud_id}`,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating blood request:", error)

    if (error instanceof z.ZodError) {
      console.log("[v0] Validation errors:", error.errors)
      return NextResponse.json({ error: "Datos inválidos", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
