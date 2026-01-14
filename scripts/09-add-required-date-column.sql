-- Add fecha_requerida column to store the user-selected required date
ALTER TABLE solicitud_sangre ADD COLUMN IF NOT EXISTS fecha_requerida TIMESTAMP;

-- Update existing records to have a default required date (7 days from creation)
UPDATE solicitud_sangre 
SET fecha_requerida = fecha_solicitud + INTERVAL '7 days' 
WHERE fecha_requerida IS NULL;

-- Add comment to clarify the difference between the two date columns
COMMENT ON COLUMN solicitud_sangre.fecha_solicitud IS 'Fecha cuando se creó la solicitud';
COMMENT ON COLUMN solicitud_sangre.fecha_requerida IS 'Fecha límite cuando se necesita la sangre (seleccionada por el usuario)';
