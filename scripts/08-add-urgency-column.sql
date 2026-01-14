-- Add urgency level column to solicitud_sangre table
ALTER TABLE solicitud_sangre ADD COLUMN IF NOT EXISTS nivel_urgencia VARCHAR(20) DEFAULT 'routine';

-- Update existing records to have a default urgency level
UPDATE solicitud_sangre SET nivel_urgencia = 'routine' WHERE nivel_urgencia IS NULL;

-- Add constraint to ensure valid urgency levels
ALTER TABLE solicitud_sangre ADD CONSTRAINT check_nivel_urgencia 
CHECK (nivel_urgencia IN ('routine', 'urgent', 'emergency', 'critical'));
