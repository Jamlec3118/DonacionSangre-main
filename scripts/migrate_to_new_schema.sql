-- Data Migration Script: From English Schema to Spanish Schema
-- This script migrates data from the old English-based schema to the new Spanish-based schema
-- Run this script after creating the new schema

-- Start transaction
BEGIN;

-- 1. Migrate blood types
INSERT INTO tipo_sangre (nombre, descripcion)
SELECT 
    type as nombre,
    CASE 
        WHEN type = 'O+' THEN 'Tipo O positivo - Donante universal para tipos positivos'
        WHEN type = 'O-' THEN 'Tipo O negativo - Donante universal'
        WHEN type = 'A+' THEN 'Tipo A positivo'
        WHEN type = 'A-' THEN 'Tipo A negativo'
        WHEN type = 'B+' THEN 'Tipo B positivo'
        WHEN type = 'B-' THEN 'Tipo B negativo'
        WHEN type = 'AB+' THEN 'Tipo AB positivo - Receptor universal'
        WHEN type = 'AB-' THEN 'Tipo AB negativo'
        ELSE 'Descripción no disponible'
    END as descripcion
FROM blood_types
WHERE NOT EXISTS (
    SELECT 1 FROM tipo_sangre ts WHERE ts.nombre = blood_types.type
);

-- 2. Migrate product types (if they don't exist)
INSERT INTO tipo_producto (nombre, descripcion)
VALUES 
    ('Sangre Total', 'Unidad completa de sangre extraída'),
    ('Glóbulos Rojos', 'Concentrado de glóbulos rojos'),
    ('Plasma', 'Plasma sanguíneo'),
    ('Plaquetas', 'Concentrado de plaquetas')
ON CONFLICT (nombre) DO NOTHING;

-- 3. Migrate status values
INSERT INTO estatus (nombre, descripcion)
VALUES 
    ('Disponible', 'Unidad disponible para uso'),
    ('Asignada', 'Unidad asignada a un paciente'),
    ('Usada', 'Unidad ya utilizada'),
    ('Vencida', 'Unidad vencida'),
    ('Pendiente', 'Solicitud pendiente de procesamiento'),
    ('En Proceso', 'Solicitud en proceso'),
    ('Cumplida', 'Solicitud cumplida'),
    ('Cancelada', 'Solicitud cancelada')
ON CONFLICT (nombre) DO NOTHING;

-- 4. Migrate users to new authentication system
INSERT INTO usuario (nombre_usuario, hash_password, salt, rol, fecha_creacion, activo)
SELECT 
    email as nombre_usuario,
    'temp_hash' as hash_password, -- Users will need to reset passwords
    'temp_salt' as salt,
    CASE 
        WHEN role = 'system_admin' THEN 'admin'
        WHEN role = 'blood_bank_admin' THEN 'staff'
        WHEN role = 'hospital_admin' THEN 'staff'
        ELSE 'user'
    END as rol,
    created_at as fecha_creacion,
    is_active as activo
FROM users
WHERE NOT EXISTS (
    SELECT 1 FROM usuario u WHERE u.nombre_usuario = users.email
);

-- 5. Migrate donors
INSERT INTO donante (
    nombre, apellido, cedula, fecha_nacimiento, genero, tipo_sangre_id,
    telefono, correo, direccion, provincia, peso, altura,
    condiciones_medicas, medicamentos, contacto_emergencia_nombre,
    contacto_emergencia_telefono, elegible, fecha_ultima_donacion,
    total_donaciones, fecha_creacion
)
SELECT 
    u.first_name as nombre,
    u.last_name as apellido,
    COALESCE(u.phone, '00000000000') as cedula, -- Default cedula, users need to update
    u.date_of_birth as fecha_nacimiento,
    CASE WHEN u.gender = 'male' THEN 'M' ELSE 'F' END as genero,
    ts.tipo_sangre_id,
    COALESCE(u.phone, '0000000000') as telefono,
    u.email as correo,
    COALESCE(u.address, 'Dirección no especificada') as direccion,
    'Santo Domingo' as provincia, -- Default province
    d.weight as peso,
    d.height as altura,
    d.medical_conditions as condiciones_medicas,
    d.medications as medicamentos,
    d.emergency_contact_name as contacto_emergencia_nombre,
    d.emergency_contact_phone as contacto_emergencia_telefono,
    CASE WHEN d.eligibility_status = 'eligible' THEN true ELSE false END as elegible,
    d.last_donation_date as fecha_ultima_donacion,
    d.total_donations as total_donaciones,
    d.created_at as fecha_creacion
FROM donors d
JOIN users u ON d.user_id = u.id
JOIN blood_types bt ON d.blood_type_id = bt.id
JOIN tipo_sangre ts ON ts.nombre = bt.type
WHERE NOT EXISTS (
    SELECT 1 FROM donante don WHERE don.correo = u.email
);

-- 6. Migrate patients
INSERT INTO paciente (
    nombre, apellido, cedula, fecha_nacimiento, genero, tipo_sangre_id,
    telefono, correo, direccion, provincia, contacto_emergencia_nombre,
    contacto_emergencia_telefono, fecha_creacion
)
SELECT 
    u.first_name as nombre,
    u.last_name as apellido,
    COALESCE(u.phone, '00000000000') as cedula,
    u.date_of_birth as fecha_nacimiento,
    CASE WHEN u.gender = 'male' THEN 'M' ELSE 'F' END as genero,
    ts.tipo_sangre_id,
    COALESCE(u.phone, '0000000000') as telefono,
    u.email as correo,
    COALESCE(u.address, 'Dirección no especificada') as direccion,
    'Santo Domingo' as provincia,
    'Contacto de emergencia' as contacto_emergencia_nombre,
    COALESCE(u.phone, '0000000000') as contacto_emergencia_telefono,
    p.created_at as fecha_creacion
FROM patients p
JOIN users u ON p.user_id = u.id
JOIN blood_types bt ON p.blood_type_id = bt.id
JOIN tipo_sangre ts ON ts.nombre = bt.type
WHERE NOT EXISTS (
    SELECT 1 FROM paciente pac WHERE pac.correo = u.email
);

-- 7. Migrate blood banks
INSERT INTO banco (
    rnc, nombre, tipo, direccion, provincia, coordenadas,
    num_contacto, url, correo, horario
)
SELECT 
    COALESCE(license_number, 'RNC-' || id) as rnc,
    name as nombre,
    'Banco de Sangre' as tipo,
    address as direccion,
    city as provincia,
    COALESCE(latitude::text || ',' || longitude::text, '18.4861,-69.9312') as coordenadas,
    phone as num_contacto,
    website as url,
    email as correo,
    'Lunes a Viernes: 8:00 AM - 5:00 PM' as horario
FROM blood_banks
WHERE NOT EXISTS (
    SELECT 1 FROM banco b WHERE b.nombre = blood_banks.name
);

-- 8. Migrate blood units
INSERT INTO unidad_sangre (
    tipo_sangre_id, tipo_producto_id, estatus_id, fecha_extraccion,
    fecha_caducidad, observaciones
)
SELECT 
    ts.tipo_sangre_id,
    tp.tipo_producto_id,
    e.estatus_id,
    bu.collection_date as fecha_extraccion,
    bu.expiration_date as fecha_caducidad,
    COALESCE(bu.notes, 'Migrado del sistema anterior') as observaciones
FROM blood_units bu
JOIN blood_types bt ON bu.blood_type_id = bt.id
JOIN tipo_sangre ts ON ts.nombre = bt.type
CROSS JOIN tipo_producto tp WHERE tp.nombre = 'Sangre Total'
JOIN estatus e ON e.nombre = CASE 
    WHEN bu.status = 'available' THEN 'Disponible'
    WHEN bu.status = 'assigned' THEN 'Asignada'
    WHEN bu.status = 'used' THEN 'Usada'
    ELSE 'Vencida'
END;

-- 9. Migrate blood requests
INSERT INTO solicitud_sangre (
    numero_solicitud, usuario_solicitante_id, paciente_id, tipo_sangre_id,
    cantidad, urgencia, indicacion_medica, fecha_solicitud, fecha_requerida,
    requerimientos_especiales, notas, estatus_id
)
SELECT 
    COALESCE(br.request_number, 'SOL-' || br.id) as numero_solicitud,
    u.usuario_id,
    p.paciente_id,
    ts.tipo_sangre_id,
    br.units_requested as cantidad,
    CASE 
        WHEN br.urgency_level = 'emergency' THEN 'Crítica'
        WHEN br.urgency_level = 'critical' THEN 'Alta'
        WHEN br.urgency_level = 'urgent' THEN 'Media'
        ELSE 'Baja'
    END as urgencia,
    br.medical_indication as indicacion_medica,
    br.created_at as fecha_solicitud,
    br.required_by_date as fecha_requerida,
    br.special_requirements as requerimientos_especiales,
    br.notes as notas,
    e.estatus_id
FROM blood_requests br
JOIN users req_user ON br.requester_id = req_user.id
JOIN usuario u ON u.nombre_usuario = req_user.email
LEFT JOIN patients pat ON br.patient_id = pat.id
LEFT JOIN users pat_user ON pat.user_id = pat_user.id
LEFT JOIN paciente p ON p.correo = pat_user.email
JOIN blood_types bt ON br.blood_type_id = bt.id
JOIN tipo_sangre ts ON ts.nombre = bt.type
JOIN estatus e ON e.nombre = CASE 
    WHEN br.status = 'pending' THEN 'Pendiente'
    WHEN br.status = 'searching' THEN 'En Proceso'
    WHEN br.status = 'fulfilled' THEN 'Cumplida'
    WHEN br.status = 'partially_fulfilled' THEN 'En Proceso'
    ELSE 'Cancelada'
END;

-- 10. Create donations records for existing donors
INSERT INTO donacion (donante_id, fecha_donacion, observaciones)
SELECT 
    d.donante_id,
    COALESCE(don.last_donation_date, d.fecha_creacion) as fecha_donacion,
    'Donación migrada del sistema anterior' as observaciones
FROM donante d
JOIN donors don ON d.correo = (SELECT email FROM users WHERE id = don.user_id)
WHERE don.last_donation_date IS NOT NULL
AND NOT EXISTS (
    SELECT 1 FROM donacion don_rec WHERE don_rec.donante_id = d.donante_id
);

-- Commit transaction
COMMIT;

-- Display migration summary
SELECT 
    'Migration Summary' as info,
    (SELECT COUNT(*) FROM tipo_sangre) as blood_types_migrated,
    (SELECT COUNT(*) FROM usuario) as users_migrated,
    (SELECT COUNT(*) FROM donante) as donors_migrated,
    (SELECT COUNT(*) FROM paciente) as patients_migrated,
    (SELECT COUNT(*) FROM banco) as blood_banks_migrated,
    (SELECT COUNT(*) FROM unidad_sangre) as blood_units_migrated,
    (SELECT COUNT(*) FROM solicitud_sangre) as requests_migrated,
    (SELECT COUNT(*) FROM donacion) as donations_migrated;
