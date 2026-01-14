-- Add correo column to paciente table to store contact email
ALTER TABLE paciente ADD COLUMN IF NOT EXISTS correo VARCHAR(255);

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_paciente_correo ON paciente(correo);
