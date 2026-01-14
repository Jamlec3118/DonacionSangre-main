-- Seed script to populate the database with sample data (Version 2)
-- This will create realistic data for the blood donation platform
-- Added TRUNCATE statements to avoid duplicate key errors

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

-- Insert sample users
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, date_of_birth, gender, address, city, state, country, postal_code, role, is_active, email_verified, created_at, updated_at) VALUES
-- Donors
('550e8400-e29b-41d4-a716-446655440001', 'maria.garcia@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'María', 'García', '+34-612-345-678', '1990-05-15', 'female', 'Calle Mayor 123', 'Madrid', 'Madrid', 'España', '28001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'carlos.lopez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Carlos', 'López', '+34-623-456-789', '1985-08-22', 'male', 'Avenida Libertad 45', 'Barcelona', 'Cataluña', 'España', '08001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'ana.martinez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Ana', 'Martínez', '+34-634-567-890', '1992-12-03', 'female', 'Plaza España 67', 'Valencia', 'Valencia', 'España', '46001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'david.rodriguez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'David', 'Rodríguez', '+34-645-678-901', '1988-03-18', 'male', 'Calle Sol 89', 'Sevilla', 'Andalucía', 'España', '41001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'laura.fernandez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Laura', 'Fernández', '+34-656-789-012', '1995-07-25', 'female', 'Avenida Constitución 12', 'Bilbao', 'País Vasco', 'España', '48001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'miguel.sanchez@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Miguel', 'Sánchez', '+34-667-890-123', '1987-11-09', 'male', 'Calle Cervantes 34', 'Zaragoza', 'Aragón', 'España', '50001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'sofia.ruiz@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Sofía', 'Ruiz', '+34-678-901-234', '1993-04-14', 'female', 'Plaza Mayor 56', 'Málaga', 'Andalucía', 'España', '29001', 'donor', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'javier.moreno@email.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Javier', 'Moreno', '+34-689-012-345', '1991-09-30', 'male', 'Calle Goya 78', 'Murcia', 'Murcia', 'España', '30001', 'donor', true, true, NOW(), NOW()),

-- Hospital staff
('550e8400-e29b-41d4-a716-446655440010', 'dr.elena.vega@hospital.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Elena', 'Vega', '+34-912-345-678', '1980-06-12', 'female', 'Hospital Central', 'Madrid', 'Madrid', 'España', '28001', 'hospital_staff', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440011', 'dr.antonio.silva@hospital.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Antonio', 'Silva', '+34-934-567-890', '1975-02-28', 'male', 'Hospital Clínic', 'Barcelona', 'Cataluña', 'España', '08001', 'hospital_staff', true, true, NOW(), NOW()),

-- Blood bank staff
('550e8400-e29b-41d4-a716-446655440012', 'admin.banco@bloodbank.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Carmen', 'Jiménez', '+34-963-456-789', '1982-10-15', 'female', 'Banco de Sangre Central', 'Valencia', 'Valencia', 'España', '46001', 'blood_bank_staff', true, true, NOW(), NOW()),

-- Admin
('550e8400-e29b-41d4-a716-446655440013', 'admin@donablood.com', '$2b$10$rOzJqQqQqQqQqQqQqQqQqOzJqQqQqQqQqQqQqQqQqOzJqQqQqQdQ', 'Administrador', 'Sistema', '+34-900-000-000', '1970-01-01', 'male', 'Oficina Central', 'Madrid', 'Madrid', 'España', '28001', 'admin', true, true, NOW(), NOW());

-- Insert donors
INSERT INTO donors (id, user_id, blood_type_id, eligibility_status, total_donations, last_donation_date, next_eligible_date, height, weight, medical_conditions, medications, emergency_contact_name, emergency_contact_phone, eligibility_notes, created_at, updated_at) VALUES
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 1, 'eligible', 5, '2024-01-15', '2024-04-15', 165.0, 60.0, 'Ninguna', 'Ninguna', 'Pedro García', '+34-612-111-111', 'Donante regular, excelente historial', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 7, 'eligible', 12, '2024-02-20', '2024-05-20', 180.0, 75.0, 'Ninguna', 'Ninguna', 'Isabel López', '+34-623-222-222', 'Donante O+ universal, muy activo', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 3, 'eligible', 3, '2024-01-10', '2024-04-10', 170.0, 65.0, 'Ninguna', 'Vitaminas', 'Roberto Martínez', '+34-634-333-333', 'Nueva donante, muy comprometida', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440004', 8, 'eligible', 8, '2024-03-01', '2024-06-01', 175.0, 70.0, 'Ninguna', 'Ninguna', 'Carmen Rodríguez', '+34-645-444-444', 'Donante O- universal, muy valioso', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440005', 2, 'eligible', 7, '2024-02-05', '2024-05-05', 162.0, 58.0, 'Ninguna', 'Ninguna', 'José Fernández', '+34-656-555-555', 'Donante regular A-', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440006', 4, 'eligible', 4, '2024-01-25', '2024-04-25', 178.0, 72.0, 'Ninguna', 'Ninguna', 'Pilar Sánchez', '+34-667-666-666', 'Donante B- comprometido', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440007', 5, 'eligible', 2, '2024-02-15', '2024-05-15', 168.0, 63.0, 'Ninguna', 'Ninguna', 'Manuel Ruiz', '+34-678-777-777', 'Donante AB+ nueva', NOW(), NOW()),
('650e8400-e29b-41d4-a716-446655440008', '550e8400-e29b-41d4-a716-446655440008', 1, 'eligible', 6, '2024-03-10', '2024-06-10', 173.0, 68.0, 'Ninguna', 'Ninguna', 'Teresa Moreno', '+34-689-888-888', 'Donante A+ regular', NOW(), NOW());

-- Insert hospitals
INSERT INTO hospitals (id, name, address, city, state, country, postal_code, phone, email, hospital_type, trauma_center_level, bed_capacity, license_number, coordinates, is_active, created_at, updated_at) VALUES
('750e8400-e29b-41d4-a716-446655440001', 'Hospital Universitario La Paz', 'Paseo de la Castellana 261', 'Madrid', 'Madrid', 'España', '28046', '+34-917-277-000', 'info@hulp.es', 'university', 'Level I', 1368, 'HOS-MAD-001', POINT(-3.6892, 40.4783), true, NOW(), NOW()),
('750e8400-e29b-41d4-a716-446655440002', 'Hospital Clínic de Barcelona', 'Carrer de Villarroel 170', 'Barcelona', 'Cataluña', 'España', '08036', '+34-932-275-400', 'info@clinic.cat', 'university', 'Level I', 868, 'HOS-BCN-001', POINT(2.1540, 41.3888), true, NOW(), NOW()),
('750e8400-e29b-41d4-a716-446655440003', 'Hospital Universitario y Politécnico La Fe', 'Avinguda de Fernando Abril Martorell 106', 'Valencia', 'Valencia', 'España', '46026', '+34-961-244-000', 'info@hospital-lafe.com', 'university', 'Level I', 992, 'HOS-VAL-001', POINT(-0.3763, 39.4561), true, NOW(), NOW()),
('750e8400-e29b-41d4-a716-446655440004', 'Hospital Universitario Virgen del Rocío', 'Avenida Manuel Siurot s/n', 'Sevilla', 'Andalucía', 'España', '41013', '+34-955-012-000', 'info@huvr.es', 'university', 'Level I', 1400, 'HOS-SEV-001', POINT(-5.9765, 37.3753), true, NOW(), NOW());

-- Insert blood banks
INSERT INTO blood_banks (id, name, address, city, state, country, postal_code, phone, email, storage_capacity, operating_hours, license_number, coordinates, is_active, created_at, updated_at) VALUES
('850e8400-e29b-41d4-a716-446655440001', 'Centro de Transfusión de Madrid', 'Calle de O''Donnell 53', 'Madrid', 'Madrid', 'España', '28009', '+34-914-262-900', 'ctm@madrid.org', 5000, 'L-V: 8:00-20:00, S: 9:00-14:00', 'BB-MAD-001', POINT(-3.6753, 40.4193), true, NOW(), NOW()),
('850e8400-e29b-41d4-a716-446655440002', 'Banc de Sang i Teixits de Catalunya', 'Passeig Taulat 106-116', 'Barcelona', 'Cataluña', 'España', '08005', '+34-932-573-500', 'info@bst.cat', 8000, 'L-V: 7:30-21:00, S: 8:00-15:00', 'BB-BCN-001', POINT(2.2069, 41.4036), true, NOW(), NOW()),
('850e8400-e29b-41d4-a716-446655440003', 'Centro de Transfusión de Valencia', 'Avenida de Francia 4', 'Valencia', 'Valencia', 'España', '46023', '+34-963-862-300', 'ctv@gva.es', 3500, 'L-V: 8:00-19:00, S: 9:00-13:00', 'BB-VAL-001', POINT(-0.3410, 39.4561), true, NOW(), NOW());

-- Insert blood units
INSERT INTO blood_units (id, unit_number, donor_id, blood_type_id, blood_bank_id, collection_date, expiration_date, volume_ml, status, test_status, storage_location, test_results, notes, created_at, updated_at) VALUES
-- Madrid blood bank units
('950e8400-e29b-41d4-a716-446655440001', 'MAD-2024-001', '650e8400-e29b-41d4-a716-446655440001', 1, '850e8400-e29b-41d4-a716-446655440001', '2024-03-15', '2024-09-15', 450, 'available', 'passed', 'Sector A-1', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'Unidad en perfecto estado', NOW(), NOW()),
('950e8400-e29b-41d4-a716-446655440002', 'MAD-2024-002', '650e8400-e29b-41d4-a716-446655440002', 7, '850e8400-e29b-41d4-a716-446655440001', '2024-03-20', '2024-09-20', 450, 'available', 'passed', 'Sector O-1', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'O+ disponible para emergencias', NOW(), NOW()),
('950e8400-e29b-41d4-a716-446655440003', 'MAD-2024-003', '650e8400-e29b-41d4-a716-446655440004', 8, '850e8400-e29b-41d4-a716-446655440001', '2024-03-18', '2024-09-18', 450, 'available', 'passed', 'Sector O-2', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'O- donante universal crítico', NOW(), NOW()),

-- Barcelona blood bank units
('950e8400-e29b-41d4-a716-446655440004', 'BCN-2024-001', '650e8400-e29b-41d4-a716-446655440003', 3, '850e8400-e29b-41d4-a716-446655440002', '2024-03-22', '2024-09-22', 450, 'available', 'passed', 'Sector B-1', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'B+ en buen estado', NOW(), NOW()),
('950e8400-e29b-41d4-a716-446655440005', 'BCN-2024-002', '650e8400-e29b-41d4-a716-446655440005', 2, '850e8400-e29b-41d4-a716-446655440002', '2024-03-25', '2024-09-25', 450, 'available', 'passed', 'Sector A-2', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'A- disponible', NOW(), NOW()),

-- Valencia blood bank units
('950e8400-e29b-41d4-a716-446655440006', 'VAL-2024-001', '650e8400-e29b-41d4-a716-446655440006', 4, '850e8400-e29b-41d4-a716-446655440003', '2024-03-28', '2024-09-28', 450, 'available', 'passed', 'Sector B-2', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'B- listo para uso', NOW(), NOW()),
('950e8400-e29b-41d4-a716-446655440007', 'VAL-2024-002', '650e8400-e29b-41d4-a716-446655440007', 5, '850e8400-e29b-41d4-a716-446655440003', '2024-03-30', '2024-09-30', 450, 'available', 'passed', 'Sector AB-1', '{"HIV": "negative", "HBV": "negative", "HCV": "negative", "syphilis": "negative"}', 'AB+ receptor universal', NOW(), NOW());

-- Insert blood requests
INSERT INTO blood_requests (id, request_number, hospital_id, requester_id, patient_id, blood_type_id, units_requested, units_fulfilled, urgency_level, status, required_by_date, medical_indication, special_requirements, notes, search_radius_km, max_search_radius_km, created_at, updated_at) VALUES
('a50e8400-e29b-41d4-a716-446655440001', 'REQ-2024-001', '750e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440010', NULL, 8, 2, 0, 'critical', 'pending', '2024-04-15 18:00:00', 'Cirugía de emergencia - trauma múltiple', 'Sangre fresca, menos de 7 días', 'Paciente politraumatizado, requiere O- urgente', 50, 200, NOW(), NOW()),
('a50e8400-e29b-41d4-a716-446655440002', 'REQ-2024-002', '750e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440011', NULL, 1, 4, 2, 'high', 'partial', '2024-04-16 12:00:00', 'Cirugía programada - trasplante hepático', 'Compatible con CMV negativo', 'Trasplante hepático programado, necesita A+', 30, 100, NOW(), NOW()),
('a50e8400-e29b-41d4-a716-446655440003', 'REQ-2024-003', '750e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440010', NULL, 7, 3, 3, 'medium', 'fulfilled', '2024-04-14 10:00:00', 'Anemia severa - tratamiento oncológico', 'Irradiada', 'Paciente oncológico con anemia severa', 25, 75, NOW(), NOW()),
('a50e8400-e29b-41d4-a716-446655440004', 'REQ-2024-004', '750e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440011', NULL, 3, 1, 0, 'low', 'pending', '2024-04-20 14:00:00', 'Cirugía electiva - prótesis de cadera', 'Estándar', 'Cirugía electiva, reserva preventiva', 40, 120, NOW(), NOW());

-- Insert emergency alerts
INSERT INTO emergency_alerts (id, created_by, request_id, alert_level, target_audience, message, geographic_scope, center_coordinates, radius_km, is_active, expires_at, created_at) VALUES
('b50e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440013', 'a50e8400-e29b-41d4-a716-446655440001', 'critical', 'donors', 'URGENTE: Se necesita sangre O- para cirugía de emergencia en Hospital La Paz. Paciente politraumatizado requiere transfusión inmediata.', 'regional', POINT(-3.6892, 40.4783), 50, true, '2024-04-15 20:00:00', NOW()),
('b50e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440013', 'a50e8400-e29b-41d4-a716-446655440002', 'high', 'donors', 'Se necesita sangre A+ para trasplante hepático programado en Hospital Clínic Barcelona. Donantes A+ por favor contacten.', 'local', POINT(2.1540, 41.3888), 30, true, '2024-04-16 15:00:00', NOW());

-- Insert hospital staff
INSERT INTO hospital_staff (id, user_id, hospital_id, department, position, is_active, created_at) VALUES
('c50e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440001', 'Hematología', 'Médico Especialista', true, NOW()),
('c50e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440011', '750e8400-e29b-41d4-a716-446655440002', 'Cirugía', 'Jefe de Servicio', true, NOW());

-- Insert blood bank staff
INSERT INTO blood_bank_staff (id, user_id, blood_bank_id, position, is_active, created_at) VALUES
('d50e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440012', '850e8400-e29b-41d4-a716-446655440003', 'Coordinador de Donaciones', true, NOW());

-- Insert donations
INSERT INTO donations (id, donor_id, blood_bank_id, blood_type_id, donation_date, volume_ml, status, pre_donation_vitals, post_donation_vitals, staff_notes, adverse_reactions, created_at, updated_at) VALUES
('e50e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440001', '850e8400-e29b-41d4-a716-446655440001', 1, '2024-03-15', 450, 'completed', '{"bp": "120/80", "pulse": 72, "temp": 36.5, "weight": 60}', '{"bp": "115/75", "pulse": 75, "temp": 36.4}', 'Donación sin complicaciones', 'Ninguna', NOW(), NOW()),
('e50e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440002', '850e8400-e29b-41d4-a716-446655440001', 7, '2024-03-20', 450, 'completed', '{"bp": "125/85", "pulse": 68, "temp": 36.6, "weight": 75}', '{"bp": "120/80", "pulse": 70, "temp": 36.5}', 'Donante experimentado, proceso fluido', 'Ninguna', NOW(), NOW()),
('e50e8400-e29b-41d4-a716-446655440003', '650e8400-e29b-41d4-a716-446655440004', '850e8400-e29b-41d4-a716-446655440001', 8, '2024-03-18', 450, 'completed', '{"bp": "118/78", "pulse": 74, "temp": 36.4, "weight": 70}', '{"bp": "115/75", "pulse": 76, "temp": 36.3}', 'Donante O- muy valioso, excelente colaboración', 'Ninguna', NOW(), NOW());

-- Insert audit logs for tracking
INSERT INTO audit_logs (id, table_name, action, record_id, user_id, old_values, new_values, ip_address, user_agent, created_at) VALUES
(gen_random_uuid(), 'donors', 'INSERT', '650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440013', NULL, '{"status": "created"}', '127.0.0.1', 'System Seed Script', NOW()),
(gen_random_uuid(), 'blood_units', 'INSERT', '950e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440013', NULL, '{"status": "created"}', '127.0.0.1', 'System Seed Script', NOW()),
(gen_random_uuid(), 'blood_requests', 'INSERT', 'a50e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440013', NULL, '{"status": "created"}', '127.0.0.1', 'System Seed Script', NOW());
