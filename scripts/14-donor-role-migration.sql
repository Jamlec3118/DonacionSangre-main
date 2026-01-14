-- Migration for Donor Role System
-- Adds necessary fields and tables for donor functionality

-- Add fields to donante table for profile completion
ALTER TABLE donante ADD COLUMN IF NOT EXISTS ubicacion VARCHAR(255);
ALTER TABLE donante ADD COLUMN IF NOT EXISTS disponibilidad VARCHAR(50) DEFAULT 'disponible';
ALTER TABLE donante ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES usuarios(usuario_id);
ALTER TABLE donante ADD COLUMN IF NOT EXISTS fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Create table for donor applications to blood requests
CREATE TABLE IF NOT EXISTS postulacion_donante (
  postulacion_id SERIAL PRIMARY KEY,
  donante_id INTEGER REFERENCES donante(donante_id),
  solicitud_id INTEGER REFERENCES solicitud_sangre(solicitud_id),
  estado VARCHAR(50) DEFAULT 'pendiente', -- pendiente, aceptada, rechazada, completada, cancelada
  fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notas TEXT
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_postulacion_donante ON postulacion_donante(donante_id);
CREATE INDEX IF NOT EXISTS idx_postulacion_solicitud ON postulacion_donante(solicitud_id);
CREATE INDEX IF NOT EXISTS idx_donante_usuario ON donante(usuario_id);

-- Update estatus table if needed
INSERT INTO estatus (nombre) VALUES ('postulado') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('aceptado') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('rechazado') ON CONFLICT DO NOTHING;
