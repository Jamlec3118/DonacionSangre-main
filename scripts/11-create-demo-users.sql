-- Updated to use correct table name 'usuarios' instead of 'users'
-- Create demo users for testing different roles
-- Password for all demo users: demo123 (hashed with bcrypt)

INSERT INTO usuarios (
  nombre_usuario, 
  hash_password, 
  rol, 
  activo,
  fecha_creacion,
  salt
) VALUES 
-- Solicitante (Patient/Requester)
(
  'solicitante@demo.com',
  '$2a$12$LQv3c1yqBw2fyuDsBxD3AuBplwRlnfqIpd89Z3pKL6YunoWEi1C2m', -- demo123
  'solicitante',
  true,
  NOW(),
  'demo_salt_1'
),

-- Donante (Donor)
(
  'donante@demo.com',
  '$2a$12$LQv3c1yqBw2fyuDsBxD3AuBplwRlnfqIpd89Z3pKL6YunoWEi1C2m', -- demo123
  'donante',
  true,
  NOW(),
  'demo_salt_2'
),

-- Hospital Admin
(
  'hospital@demo.com',
  '$2a$12$LQv3c1yqBw2fyuDsBxD3AuBplwRlnfqIpd89Z3pKL6YunoWEi1C2m', -- demo123
  'hospital',
  true,
  NOW(),
  'demo_salt_3'
),

-- Blood Bank Admin
(
  'banco@demo.com',
  '$2a$12$LQv3c1yqBw2fyuDsBxD3AuBplwRlnfqIpd89Z3pKL6YunoWEi1C2m', -- demo123
  'banco',
  true,
  NOW(),
  'demo_salt_4'
),

-- System Admin
(
  'admin@demo.com',
  '$2a$12$LQv3c1yqBw2fyuDsBxD3AuBplwRlnfqIpd89Z3pKL6YunoWEi1C2m', -- demo123
  'admin',
  true,
  NOW(),
  'demo_salt_5'
);

-- Removed references to non-existent tables like 'patients' and 'donors'
-- The usuarios table is the main user table in this schema
