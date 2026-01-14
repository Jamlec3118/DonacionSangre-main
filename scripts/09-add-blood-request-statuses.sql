-- Add missing status values for blood requests
-- This ensures the operator can accept/reject blood requests

-- Insert status values if they don't exist
INSERT INTO estatus (nombre) 
SELECT 'Pendiente'
WHERE NOT EXISTS (SELECT 1 FROM estatus WHERE LOWER(nombre) = 'pendiente');

INSERT INTO estatus (nombre) 
SELECT 'Aprobada'
WHERE NOT EXISTS (SELECT 1 FROM estatus WHERE LOWER(nombre) = 'aprobada');

INSERT INTO estatus (nombre) 
SELECT 'Rechazada'
WHERE NOT EXISTS (SELECT 1 FROM estatus WHERE LOWER(nombre) = 'rechazada');

INSERT INTO estatus (nombre) 
SELECT 'Completada'
WHERE NOT EXISTS (SELECT 1 FROM estatus WHERE LOWER(nombre) = 'completada');

INSERT INTO estatus (nombre) 
SELECT 'En Proceso'
WHERE NOT EXISTS (SELECT 1 FROM estatus WHERE LOWER(nombre) = 'en proceso');

-- Show all status values
SELECT estatus_id, nombre FROM estatus ORDER BY estatus_id;
