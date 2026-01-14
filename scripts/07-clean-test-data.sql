-- Limpiar datos de prueba existentes
-- Solo mantener datos esenciales del sistema

-- Primero, verificar qué datos tenemos actualmente
SELECT 'Solicitudes antes de limpiar:' as info, COUNT(*) as count FROM solicitud_sangre
UNION ALL
SELECT 'Con usuario_creador NULL:', COUNT(*) FROM solicitud_sangre WHERE usuario_creador IS NULL
UNION ALL
SELECT 'Con usuario_creador sistema:', COUNT(*) FROM solicitud_sangre WHERE usuario_creador = 'sistema'
UNION ALL
SELECT 'Con usuario_creador temp-user:', COUNT(*) FROM solicitud_sangre WHERE usuario_creador LIKE 'temp-user%';

-- Limpiar todas las solicitudes de prueba/sistema
DELETE FROM solicitud_sangre WHERE 
  usuario_creador IS NULL 
  OR usuario_creador = 'sistema' 
  OR usuario_creador = ''
  OR usuario_creador LIKE 'temp-user%';

-- Limpiar pacientes huérfanos (que no tienen solicitudes asociadas)
DELETE FROM paciente WHERE paciente_id NOT IN (
    SELECT DISTINCT paciente_id FROM solicitud_sangre WHERE paciente_id IS NOT NULL
);

-- Limpiar solicitudes legacy huérfanas
DELETE FROM solicitud WHERE solicitud_id NOT IN (
    SELECT DISTINCT solicitud_id FROM solicitud_sangre WHERE solicitud_id IS NOT NULL
);

-- Verificar el resultado de la limpieza
SELECT 'Solicitudes después de limpiar:' as info, COUNT(*) as count FROM solicitud_sangre
UNION ALL
SELECT 'Pacientes restantes:', COUNT(*) FROM paciente
UNION ALL
SELECT 'Solicitudes legacy restantes:', COUNT(*) FROM solicitud;

-- Asegurar que los estados básicos existan
INSERT INTO estatus (nombre) VALUES ('Pendiente') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('En Proceso') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('Completada') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('Cancelada') ON CONFLICT DO NOTHING;

SELECT 'Estados disponibles:' as info, nombre as estado FROM estatus ORDER BY estatus_id;
