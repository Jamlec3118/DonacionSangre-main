-- Create a demo user for testing
-- Username: demo
-- Password: demo123

-- Note: This hash was generated with bcrypt for password "demo123"
-- You can also register users directly through the signup page

INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion)
VALUES (
  'demo',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'bcrypt',
  'usuario',
  true,
  NOW()
)
ON CONFLICT (nombre_usuario) DO NOTHING;
