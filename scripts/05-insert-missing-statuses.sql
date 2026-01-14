-- Insert missing status values
INSERT INTO estatus (nombre) VALUES 
  ('Pendiente'),
  ('En Proceso'),
  ('Completada'),
  ('Cancelada')
ON CONFLICT DO NOTHING;

-- Verify the statuses were inserted
SELECT * FROM estatus ORDER BY estatus_id;
