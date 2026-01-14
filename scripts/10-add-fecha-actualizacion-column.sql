-- Add fecha_actualizacion column to solicitud_sangre table
ALTER TABLE solicitud_sangre 
ADD COLUMN fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Update existing records to have a fecha_actualizacion value
UPDATE solicitud_sangre 
SET fecha_actualizacion = fecha_solicitud 
WHERE fecha_actualizacion IS NULL;

-- Add a trigger to automatically update fecha_actualizacion when records are modified
CREATE OR REPLACE FUNCTION update_fecha_actualizacion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_fecha_actualizacion
    BEFORE UPDATE ON solicitud_sangre
    FOR EACH ROW
    EXECUTE FUNCTION update_fecha_actualizacion();
