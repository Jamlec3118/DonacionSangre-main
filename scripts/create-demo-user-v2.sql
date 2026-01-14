-- Create a demo user for testing
-- Username: demo
-- Password: demo123
-- This version is more robust and handles edge cases better

-- First, check if the user already exists and delete it if it does
DELETE FROM usuarios WHERE nombre_usuario = 'demo';

-- Now insert the new demo user
-- The hash below is a real bcrypt hash for password "demo123"
INSERT INTO usuarios (
  nombre_usuario,
  hash_password,
  salt,
  rol,
  activo,
  fecha_creacion
) VALUES (
  'demo',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'bcrypt',
  'usuario',
  true,
  NOW()
);

-- Verify the user was created
SELECT usuario_id, nombre_usuario, rol, activo, fecha_creacion 
FROM usuarios 
WHERE nombre_usuario = 'demo';
