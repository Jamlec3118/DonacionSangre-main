-- Add user tracking to existing tables
-- This script adds user association to blood requests

-- Add usuario_creador column to solicitud_sangre table if it doesn't exist
ALTER TABLE solicitud_sangre ADD COLUMN IF NOT EXISTS usuario_creador VARCHAR(255);

-- Create index for better performance when filtering by user
CREATE INDEX IF NOT EXISTS idx_solicitud_sangre_usuario_creador ON solicitud_sangre(usuario_creador);

-- Update existing records to have a default user (optional)
-- UPDATE solicitud_sangre SET usuario_creador = 'sistema' WHERE usuario_creador IS NULL;

-- Add comment to document the column
COMMENT ON COLUMN solicitud_sangre.usuario_creador IS 'ID del usuario que creó la solicitud de sangre';
