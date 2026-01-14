-- Add missing columns to solicitud_sangre table to support the blood request form
ALTER TABLE solicitud_sangre 
ADD COLUMN IF NOT EXISTS numero_solicitud VARCHAR(50) UNIQUE,
ADD COLUMN IF NOT EXISTS usuario_solicitante_id INTEGER,
ADD COLUMN IF NOT EXISTS tipo_sangre_id INTEGER,
ADD COLUMN IF NOT EXISTS cantidad INTEGER,
ADD COLUMN IF NOT EXISTS urgencia VARCHAR(20),
ADD COLUMN IF NOT EXISTS indicacion_medica TEXT,
ADD COLUMN IF NOT EXISTS fecha_requerida TIMESTAMP,
ADD COLUMN IF NOT EXISTS requerimientos_especiales TEXT,
ADD COLUMN IF NOT EXISTS notas TEXT,
ADD COLUMN IF NOT EXISTS nombre_paciente VARCHAR(100),
ADD COLUMN IF NOT EXISTS apellido_paciente VARCHAR(100),
ADD COLUMN IF NOT EXISTS edad_paciente INTEGER,
ADD COLUMN IF NOT EXISTS genero_paciente VARCHAR(20),
ADD COLUMN IF NOT EXISTS hospital VARCHAR(100),
ADD COLUMN IF NOT EXISTS medico_responsable VARCHAR(100),
ADD COLUMN IF NOT EXISTS telefono_contacto VARCHAR(20),
ADD COLUMN IF NOT EXISTS email_contacto VARCHAR(100),
ADD COLUMN IF NOT EXISTS radio_busqueda_km INTEGER DEFAULT 50;

-- Add foreign key constraints if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'fk_solicitud_sangre_tipo_sangre') THEN
        ALTER TABLE solicitud_sangre 
        ADD CONSTRAINT fk_solicitud_sangre_tipo_sangre 
        FOREIGN KEY (tipo_sangre_id) REFERENCES tipo_sangre(tipo_sangre_id);
    END IF;
END $$;

-- Update existing records to have default values for new columns
UPDATE solicitud_sangre 
SET 
    numero_solicitud = 'SOL-' || solicitud_id || '-' || EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER,
    usuario_solicitante_id = 1,
    cantidad = 1,
    urgencia = 'Media',
    indicacion_medica = 'Indicación médica no especificada',
    fecha_requerida = fecha_solicitud + INTERVAL '7 days',
    radio_busqueda_km = 50
WHERE numero_solicitud IS NULL;
