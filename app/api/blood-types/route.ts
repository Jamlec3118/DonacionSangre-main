import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const bloodTypes = await sql`
      SELECT tipo_sangre_id, nombre
      FROM tipo_sangre
      ORDER BY 
        CASE nombre
          WHEN 'O-' THEN 1
          WHEN 'O+' THEN 2
          WHEN 'A-' THEN 3
          WHEN 'A+' THEN 4
          WHEN 'B-' THEN 5
          WHEN 'B+' THEN 6
          WHEN 'AB-' THEN 7
          WHEN 'AB+' THEN 8
        END
    `

    return NextResponse.json(bloodTypes)
  } catch (error) {
    console.error("Error fetching blood types:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
