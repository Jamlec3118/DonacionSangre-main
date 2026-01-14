-- Add appointment fields to solicitud_sangre table
-- This allows operators to schedule appointments for blood delivery

ALTER TABLE solicitud_sangre 
ADD COLUMN IF NOT EXISTS fecha_cita TIMESTAMP,
ADD COLUMN IF NOT EXISTS lugar_cita VARCHAR(255),
ADD COLUMN IF NOT EXISTS notas TEXT;

-- Add index for faster queries on fecha_cita
CREATE INDEX IF NOT EXISTS idx_solicitud_sangre_fecha_cita ON solicitud_sangre(fecha_cita);
