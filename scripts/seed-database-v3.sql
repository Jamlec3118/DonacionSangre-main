-- Seed script to populate the database with sample data (Version 3)
-- This will create realistic data for the blood donation platform
-- Fixed role values to match database constraints

-- Clear existing data to avoid conflicts
TRUNCATE TABLE audit_logs CASCADE;
TRUNCATE TABLE donations CASCADE;
TRUNCATE TABLE blood_bank_staff CASCADE;
TRUNCATE TABLE hospital_staff CASCADE;
TRUNCATE TABLE emergency_alerts CASCADE;
TRUNCATE TABLE blood_requests CASCADE;
TRUNCATE TABLE blood_units CASCADE;
TRUNCATE TABLE blood_banks CASCADE;
TRUNCATE TABLE hospitals CASCADE;
TRUNCATE TABLE donors CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE blood_types CASCADE;

-- First, insert blood types
INSERT INTO blood_types (id, type, can_donate_to, can_receive_from) VALUES
(1, 'A+', ARRAY['A+', 'AB+'], ARRAY['A+', 'A-', 'O+', 'O-']),
(2, 'A-', ARRAY['A+', 'A-', 'AB+', 'AB-'], ARRAY['A-', 'O-']),
(3, 'B+', ARRAY['B+', 'AB+'], ARRAY['B+', 'B-', 'O+', 'O-']),
(4, 'B-', ARRAY['B+', 'B-', 'AB+', 'AB-'], ARRAY['B-', 'O-']),
(5, 'AB+', ARRAY['AB+'], ARRAY['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
(6, 'AB-', ARRAY['AB+', 'AB-'], ARRAY['A-', 'B-', 'AB-', 'O-']),
(7, 'O+', ARRAY['A+', 'B+', 'AB+', 'O+'], ARRAY['O+', 'O-']),
(8, 'O-', ARRAY['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], ARRAY['O-']);

-- Updated role values to match database constraints (user instead of donor, staff instead of specific roles)
-- Insert sample users
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, date_of_birth, gender, address, city, state, country, postal_code, role, is_active, email_verified, created_at, updated_at) VALUES
-- Donors
('550e8400-e29b-41d4-a716-446655440001', 'maria.garcia@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'María', 'García', '+34-612-345-678', '1990-05-15', 'female', 'Calle Mayor 123', 'Madrid', 'Madrid', 'España', '28001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'carlos.lopez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Carlos', 'López', '+34-623-456-789', '1985-08-22', 'male', 'Avenida Libertad 45', 'Barcelona', 'Cataluña', 'España', '08001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'ana.martinez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Ana', 'Martínez', '+34-634-567-890', '1992-12-03', 'female', 'Plaza España 67', 'Valencia', 'Valencia', 'España', '46001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'david.rodriguez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'David', 'Rodríguez', '+34-645-678-901', '1988-03-18', 'male', 'Calle Sol 89', 'Sevilla', 'Andalucía', 'España', '41001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'laura.fernandez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Laura', 'Fernández', '+34-656-789-012', '1995-07-25', 'female', 'Avenida Constitución 12', 'Bilbao', 'País Vasco', 'España', '48001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'miguel.sanchez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Miguel', 'Sánchez', '+34-667-890-123', '1987-11-09', 'male', 'Calle Cervantes 34', 'Zaragoza', 'Aragón', 'España', '50001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'sofia.ruiz@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Sofía', 'Ruiz', '+34-678-901-234', '1993-04-14', 'female', 'Plaza Mayor 56', 'Málaga', 'Andalucía', 'España', '29001', 'user', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'javier.moreno@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Javier', 'Moreno', '+34-689-012-345', '1991-09-30', 'male', 'Calle Goya 78', 'Murcia', 'Murcia', 'España', '30001', 'user', true, true, NOW(), NOW()),

-- Hospital staff
('550e8400-e29b-41d4-a716-446655440010', 'dr.elena.vega@hospital.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Elena', 'Vega', '+34-912-345-678', '1980-06-12', 'female', 'Hospital Central', 'Madrid', 'Madrid', 'España', '28001', 'staff', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440011', 'dr.antonio.silva@hospital.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Antonio', 'Silva', '+34-934-567-890', '1975-02-28', 'male', 'Hospital Clínic', 'Barcelona', 'Cataluña', 'España', '08001', 'staff', true, true, NOW(), NOW()),

-- Blood bank staff
('550e8400-e29b-41d4-a716-446655440012', 'admin.banco@bloodbank.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Carmen', 'Jiménez', '+34-963-456-789', '1982-10-15', 'female', 'Banco de Sangre Central', 'Valencia', 'Valencia', 'España', '46001', 'staff', true, true, NOW(), NOW()),

-- Admin
('550e8400-e29b-41d4-a716-446655440013', 'admin@donablood.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Administrador', 'Sistema', '+34-900-000-000', '1970-01-01', 'male', 'Oficina Central', 'Madrid', 'Madrid', 'España', '28001', 'admin', true, true, NOW(), NOW());
