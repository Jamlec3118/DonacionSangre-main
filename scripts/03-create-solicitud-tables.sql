-- Create solicitud_donacion table for donation requests
CREATE TABLE IF NOT EXISTS solicitud_donacion (
  solicitud_donacion_id SERIAL PRIMARY KEY,
  donante_id INTEGER NOT NULL REFERENCES donante(donante_id),
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT NOW(),
  estatus VARCHAR(50) NOT NULL DEFAULT 'pendiente',
  fecha_cita TIMESTAMP,
  notas TEXT,
  operador_id INTEGER REFERENCES usuarios(usuario_id),
  fecha_actualizacion TIMESTAMP DEFAULT NOW()
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_solicitud_donacion_donante ON solicitud_donacion(donante_id);
CREATE INDEX IF NOT EXISTS idx_solicitud_donacion_estatus ON solicitud_donacion(estatus);
