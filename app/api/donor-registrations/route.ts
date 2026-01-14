import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET() {
  try {
    console.log("[v0] API: Fetching donor registrations...")

    const registrations = await sql`
      SELECT 
        c.candidato_id as id,
        CONCAT('DR-', LPAD(c.candidato_id::text, 6, '0')) as registration_number,
        ts.nombre as blood_type,
        CASE 
          WHEN c.estatus_id = 1 THEN 'pending'
          WHEN c.estatus_id = 2 THEN 'approved'
          WHEN c.estatus_id = 3 THEN 'rejected'
          WHEN c.estatus_id = 4 THEN 'active'
          ELSE 'pending'
        END as status,
        CASE 
          WHEN c.estatus_id = 1 THEN 'Pendiente'
          WHEN c.estatus_id = 2 THEN 'Aprobado'
          WHEN c.estatus_id = 3 THEN 'Rechazado'
          WHEN c.estatus_id = 4 THEN 'Activo'
          ELSE 'Pendiente'
        END as status_display,
        'eligible' as eligibility_status,
        c.nombre as first_name,
        '' as last_name,
        c.edad as age,
        c.num_contacto as phone,
        COALESCE(d.total_donaciones, 0) as total_donations,
        d.ultima_donacion as last_donation_date,
        NOW() as created_at,
        NOW() as updated_at
      FROM candidato c
      LEFT JOIN tipo_sangre ts ON c.tipo_sangre_id = ts.tipo_sangre_id
      LEFT JOIN donante d ON c.candidato_id = d.candidato_id
      WHERE c.candidato_id IS NOT NULL
      ORDER BY c.candidato_id DESC
    `

    console.log("[v0] API: Found", registrations.length, "donor registrations")

    return NextResponse.json({
      success: true,
      registrations: registrations.map((reg) => ({
        id: reg.id.toString(),
        registrationNumber: reg.registration_number,
        bloodType: reg.blood_type,
        status: reg.status,
        statusDisplay: reg.status_display,
        eligibilityStatus: reg.eligibility_status,
        firstName: reg.first_name,
        lastName: reg.last_name,
        age: reg.age,
        phone: reg.phone,
        totalDonations: reg.total_donations,
        lastDonationDate: reg.last_donation_date,
        createdAt: reg.created_at,
        updatedAt: reg.updated_at,
      })),
    })
  } catch (error) {
    console.error("Error fetching donor registrations:", error)
    return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] API: Creating donor registration with data:", body)

    const {
      firstName,
      lastName,
      age,
      phone,
      email,
      bloodType,
      weight,
      height,
      medicalConditions,
      medications,
      lastDonationDate,
      emergencyContactName,
      emergencyContactPhone,
    } = body

    // Validate required fields
    if (!firstName || !age || !phone || !bloodType || !weight || !height) {
      return NextResponse.json({ success: false, message: "Faltan campos requeridos" }, { status: 400 })
    }

    // Get blood type ID
    const bloodTypeResult = await sql`
      SELECT tipo_sangre_id FROM tipo_sangre WHERE nombre = ${bloodType}
    `

    if (bloodTypeResult.length === 0) {
      return NextResponse.json({ success: false, message: "Tipo de sangre no válido" }, { status: 400 })
    }

    const bloodTypeId = bloodTypeResult[0].tipo_sangre_id

    // Get pending status ID (assuming 1 is pending)
    const statusResult = await sql`
      SELECT estatus_id FROM estatus WHERE nombre = 'Pendiente' LIMIT 1
    `

    const statusId = statusResult.length > 0 ? statusResult[0].estatus_id : 1

    // Create candidate record
    const candidateResult = await sql`
      INSERT INTO candidato (
        nombre, 
        edad, 
        num_contacto, 
        tipo_sangre_id, 
        estatus_id,
        num_identificacion,
        coordenadas
      ) VALUES (
        ${firstName + (lastName ? " " + lastName : "")}, 
        ${Number.parseInt(age)}, 
        ${phone}, 
        ${bloodTypeId}, 
        ${statusId},
        ${phone}, -- Using phone as temp ID
        'N/A'
      )
      RETURNING candidato_id
    `

    const candidateId = candidateResult[0].candidato_id

    console.log("[v0] API: Created donor registration with ID:", candidateId)

    return NextResponse.json({
      success: true,
      message: "Registro de donante creado exitosamente",
      registration: {
        id: candidateId.toString(),
        registrationNumber: `DR-${candidateId.toString().padStart(6, "0")}`,
      },
    })
  } catch (error) {
    console.error("Error creating donor registration:", error)
    return NextResponse.json({ success: false, message: "Error interno del servidor" }, { status: 500 })
  }
}
