import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set")
}

export const sql = neon(process.env.DATABASE_URL)

export const query = sql

export async function createUser(userData: {
  nombreUsuario: string
  hashPassword: string
  salt: string
  rol?: string
}) {
  const result = await sql`
    INSERT INTO usuarios (
      nombre_usuario, hash_password, salt, rol, activo
    ) VALUES (
      ${userData.nombreUsuario}, ${userData.hashPassword}, ${userData.salt}, 
      ${userData.rol || "user"}, true
    )
    RETURNING usuario_id, nombre_usuario, rol, fecha_creacion, activo
  `
  return result[0]
}

export async function getUserByUsername(nombreUsuario: string) {
  const result = await sql`
    SELECT usuario_id, nombre_usuario, hash_password, salt, rol, 
           activo, fecha_creacion
    FROM usuarios 
    WHERE nombre_usuario = ${nombreUsuario} AND activo = true
  `
  return result[0] || null
}

export async function getUserById(usuarioId: number) {
  const result = await sql`
    SELECT usuario_id, nombre_usuario, rol, activo, fecha_creacion
    FROM usuarios 
    WHERE usuario_id = ${usuarioId} AND activo = true
  `
  return result[0] || null
}

export async function updateUserStatus(usuarioId: number, activo = true) {
  const result = await sql`
    UPDATE usuarios 
    SET activo = ${activo}
    WHERE usuario_id = ${usuarioId}
    RETURNING usuario_id, activo
  `
  return result[0]
}

export async function getBancos() {
  const result = await sql`
    SELECT banco_id, nombre, tipo, direccion, provincia, num_contacto, correo, horario
    FROM banco
    ORDER BY nombre
  `
  return result
}

export async function getCandidatos() {
  const result = await sql`
    SELECT c.candidato_id, c.nombre, c.edad, c.num_identificacion, c.num_contacto,
           ts.nombre as tipo_sangre, c.coordenadas, e.nombre as estatus
    FROM candidato c
    JOIN tipo_sangre ts ON ts.tipo_sangre_id = c.tipo_sangre_id
    JOIN estatus e ON e.estatus_id = c.estatus_id
    ORDER BY c.nombre
  `
  return result
}

export async function getDonantes() {
  const result = await sql`
    SELECT d.donante_id, c.nombre, c.edad, c.num_contacto,
           ts.nombre as tipo_sangre, d.primer_donacion, d.ultima_donacion,
           d.total_donaciones, e.nombre as estatus
    FROM donante d
    JOIN candidato c ON c.candidato_id = d.candidato_id
    JOIN tipo_sangre ts ON ts.tipo_sangre_id = c.tipo_sangre_id
    JOIN estatus e ON e.estatus_id = d.estatus_id
    ORDER BY c.nombre
  `
  return result
}

export async function getUnidadesSangre() {
  const result = await sql`
    SELECT u.unidad_id, ts.nombre as tipo_sangre, tp.nombre as tipo_producto,
           u.fecha_extraccion, u.fecha_caducidad, e.nombre as estatus,
           u.fecha_usada, p.nombre as paciente_usado
    FROM unidad_sangre u
    JOIN tipo_sangre ts ON ts.tipo_sangre_id = u.tipo_sangre_id
    JOIN tipo_producto tp ON tp.tipo_producto_id = u.tipo_producto_id
    JOIN estatus e ON e.estatus_id = u.estatus_id
    LEFT JOIN paciente p ON p.paciente_id = u.paciente_usado_id
    ORDER BY u.fecha_extraccion DESC
  `
  return result
}

export async function getSolicitudes() {
  const result = await sql`
    SELECT s.solicitud_id, sol.nombre as solicitante, p.nombre as paciente,
           s.tipo_req, s.cantidad_req, s.fecha_creada, s.fecha_limite
    FROM solicitud s
    JOIN solicitante sol ON sol.solicitante_id = s.solicitante_id
    LEFT JOIN paciente p ON p.paciente_id = s.paciente_id
    ORDER BY s.fecha_creada DESC
  `
  return result
}

export async function getInventarioDisponible() {
  const result = await sql`
    SELECT ts.nombre as tipo_sangre, tp.nombre as tipo_producto,
           COUNT(*) as cantidad_disponible
    FROM unidad_sangre u
    JOIN tipo_sangre ts ON ts.tipo_sangre_id = u.tipo_sangre_id
    JOIN tipo_producto tp ON tp.tipo_producto_id = u.tipo_producto_id
    JOIN estatus e ON e.estatus_id = u.estatus_id
    WHERE e.nombre = 'Disponible'
    GROUP BY ts.nombre, tp.nombre, ts.tipo_sangre_id, tp.tipo_producto_id
    ORDER BY ts.nombre, tp.nombre
  `
  return result
}

export async function getSolicitudesUrgentes() {
  const result = await sql`
    SELECT s.solicitud_id, sol.nombre as solicitante, p.nombre as paciente,
           s.tipo_req, s.cantidad_req, s.fecha_creada, s.fecha_limite,
           sol.hospital
    FROM solicitud s
    JOIN solicitante sol ON sol.solicitante_id = s.solicitante_id
    LEFT JOIN paciente p ON p.paciente_id = s.paciente_id
    WHERE s.fecha_limite <= CURRENT_TIMESTAMP + INTERVAL '24 hours'
    ORDER BY s.fecha_limite ASC
  `
  return result
}
