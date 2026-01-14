-- Crear usuario operador del banco de sangre
-- Usuario: operador1
-- Contraseña: operador123

-- Habilitar extensión pgcrypto para generar hash bcrypt
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Usar crypt() para generar hash bcrypt válido en lugar de hash placeholder
INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion)
VALUES (
  'operador1',
  crypt('operador123', gen_salt('bf', 10)), -- Genera hash bcrypt con 10 rounds
  'salt_placeholder',
  'operador_banco',
  true,
  NOW()
)
ON CONFLICT (nombre_usuario) DO NOTHING;
