-- Add cantidad_requerida column to solicitud_sangre table
ALTER TABLE solicitud_sangre 
ADD COLUMN IF NOT EXISTS cantidad_requerida INTEGER DEFAULT 1;

-- Update existing records to have a default value
UPDATE solicitud_sangre 
SET cantidad_requerida = 1 
WHERE cantidad_requerida IS NULL;
