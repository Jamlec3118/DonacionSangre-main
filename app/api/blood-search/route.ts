import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"

interface BloodSearchResult {
  bloodBankId: number
  bloodBankName: string
  bloodType: string
  availableUnits: number
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Blood search request:", body)

    const { bloodType } = body

    if (!bloodType) {
      return NextResponse.json({ error: "Tipo de sangre requerido" }, { status: 400 })
    }

    const compatibleTypes = getCompatibleBloodTypes(bloodType)
    console.log("[v0] Compatible blood types for", bloodType, ":", compatibleTypes)

    const searchResults = await searchBloodUnits(compatibleTypes)
    console.log(
      "[v0] Total search results:",
      searchResults.length,
      "types with",
      searchResults.reduce((sum, r) => sum + r.availableUnits, 0),
      "total units",
    )

    return NextResponse.json({
      results: searchResults,
      totalAvailableUnits: searchResults.reduce((sum, result) => sum + result.availableUnits, 0),
    })
  } catch (error) {
    console.error("[v0] Blood search error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

function getCompatibleBloodTypes(requestedType: string): string[] {
  const compatibility: Record<string, string[]> = {
    "AB+": ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
    "AB-": ["AB-", "A-", "B-", "O-"],
    "A+": ["A+", "A-", "O+", "O-"],
    "A-": ["A-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"],
    "B-": ["B-", "O-"],
    "O+": ["O+", "O-"],
    "O-": ["O-"],
  }
  return compatibility[requestedType] || []
}

async function searchBloodUnits(compatibleTypes: string[]): Promise<BloodSearchResult[]> {
  const searchResults: BloodSearchResult[] = []

  try {
    console.log("[v0] Searching for blood types:", compatibleTypes)

    const results = await sql`
      SELECT 
        1 as blood_bank_id,
        'Banco Central de Sangre' as blood_bank_name,
        ts.nombre as blood_type,
        COUNT(u.unidad_id) as available_units
      FROM unidad_sangre u
      JOIN tipo_sangre ts ON u.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON u.estatus_id = e.estatus_id
      WHERE LOWER(e.nombre) = 'disponible'
        AND u.fecha_caducidad > CURRENT_DATE
      GROUP BY ts.nombre
      HAVING COUNT(u.unidad_id) > 0
      ORDER BY available_units DESC
    `

    console.log("[v0] Query returned", results.length, "blood type groups")

    for (const row of results) {
      if (!compatibleTypes.includes(row.blood_type)) {
        continue
      }

      console.log("[v0] Found", row.available_units, "units of type", row.blood_type)

      searchResults.push({
        bloodBankId: row.blood_bank_id,
        bloodBankName: row.blood_bank_name,
        bloodType: row.blood_type,
        availableUnits: Number(row.available_units),
      })
    }
  } catch (error) {
    console.error("[v0] Error in blood search query:", error)
  }

  return searchResults
}
