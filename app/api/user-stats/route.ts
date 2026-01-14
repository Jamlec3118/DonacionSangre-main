import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getToken } from "next-auth/jwt"

async function getCurrentUserId(request: NextRequest): Promise<string> {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (token?.sub) {
      return token.sub
    }
  } catch (error) {
    console.log("[v0] No valid session found, using temporary user ID")
  }

  const forwarded = request.headers.get("x-forwarded-for")
  const ip = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip") || "unknown"
  return `temp-user-${ip.replace(/\./g, "-")}`
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request)

    console.log("[v0] Getting stats for user:", userId)

    const statsResult = await sql`
      SELECT 
        COUNT(*) as total_requests,
        COUNT(CASE WHEN e.nombre IN ('Pendiente', 'En Evaluación', 'Asignada') THEN 1 END) as active_requests,
        COUNT(CASE WHEN e.nombre = 'Entregada' THEN 1 END) as completed_requests,
        COUNT(CASE WHEN e.nombre = 'Pendiente' THEN 1 END) as pending_requests
      FROM solicitud_sangre s
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE s.usuario_creador = ${userId}
        AND s.usuario_creador IS NOT NULL
        AND s.usuario_creador != ''
    `

    const stats = statsResult[0] || {
      total_requests: 0,
      active_requests: 0,
      completed_requests: 0,
      pending_requests: 0,
    }

    const recentRequests = await sql`
      SELECT 
        s.solicitud_id,
        COALESCE(p.nombre, 'Paciente') as nombre_paciente,
        COALESCE(ts.nombre, 'N/A') as tipo_sangre,
        e.nombre as estado,
        'Media' as nivel_urgencia,
        s.fecha_solicitud as fecha_creacion
      FROM solicitud_sangre s
      LEFT JOIN paciente p ON s.paciente_id = p.paciente_id
      LEFT JOIN tipo_sangre ts ON p.tipo_sangre_id = ts.tipo_sangre_id
      JOIN estatus e ON s.estatus_id = e.estatus_id
      WHERE s.usuario_creador = ${userId}
        AND s.usuario_creador IS NOT NULL
        AND s.usuario_creador != ''
      ORDER BY s.fecha_solicitud DESC 
      LIMIT 5
    `

    console.log("[v0] Found stats:", stats)
    console.log("[v0] Found recent requests:", recentRequests.length)

    return NextResponse.json({
      stats: {
        totalRequests: Number.parseInt(stats.total_requests) || 0,
        activeRequests: Number.parseInt(stats.active_requests) || 0,
        completedRequests: Number.parseInt(stats.completed_requests) || 0,
        pendingRequests: Number.parseInt(stats.pending_requests) || 0,
      },
      recentRequests: recentRequests.map((req) => ({
        id: `REQ-${String(req.solicitud_id).padStart(3, "0")}`,
        patientName: req.nombre_paciente,
        bloodType: req.tipo_sangre,
        status: req.estado,
        urgency: req.nivel_urgencia,
        createdAt: req.fecha_creacion,
      })),
    })
  } catch (error) {
    console.error("[v0] Error fetching user stats:", error)
    return NextResponse.json({ error: "Error fetching user statistics" }, { status: 500 })
  }
}
