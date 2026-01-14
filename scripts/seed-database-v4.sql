-- Limpiar todas las tablas en el orden correcto para evitar violaciones de clave foránea
TRUNCATE TABLE notification_logs CASCADE;
TRUNCATE TABLE medical_tests CASCADE;
TRUNCATE TABLE emergency_alerts CASCADE;
TRUNCATE TABLE blood_assignments CASCADE;
TRUNCATE TABLE blood_requests CASCADE;
TRUNCATE TABLE donations CASCADE;
TRUNCATE TABLE blood_units CASCADE;
TRUNCATE TABLE hospital_staff CASCADE;
TRUNCATE TABLE blood_bank_staff CASCADE;
TRUNCATE TABLE donors CASCADE;
TRUNCATE TABLE patients CASCADE;
TRUNCATE TABLE hospitals CASCADE;
TRUNCATE TABLE blood_banks CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE blood_types CASCADE;

-- Insertar tipos de sangre
INSERT INTO blood_types (id, type, can_donate_to, can_receive_from) VALUES
(1, 'O-', ARRAY['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], ARRAY['O-']),
(2, 'O+', ARRAY['O+', 'A+', 'B+', 'AB+'], ARRAY['O-', 'O+']),
(3, 'A-', ARRAY['A-', 'A+', 'AB-', 'AB+'], ARRAY['O-', 'A-']),
(4, 'A+', ARRAY['A+', 'AB+'], ARRAY['O-', 'O+', 'A-', 'A+']),
(5, 'B-', ARRAY['B-', 'B+', 'AB-', 'AB+'], ARRAY['O-', 'B-']),
(6, 'B+', ARRAY['B+', 'AB+'], ARRAY['O-', 'O+', 'B-', 'B+']),
(7, 'AB-', ARRAY['AB-', 'AB+'], ARRAY['O-', 'A-', 'B-', 'AB-']),
(8, 'AB+', ARRAY['AB+'], ARRAY['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']);

-- Insertar usuarios con roles simples
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, date_of_birth, gender, address, city, state, country, postal_code, role, is_active, email_verified, created_at, updated_at) VALUES
-- Using simple role values: 'admin', 'user'
(gen_random_uuid(), 'admin@donablood.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Admin', 'Sistema', '+34-600-000-001', '1980-01-01', 'male', 'Calle Principal 1', 'Madrid', 'Madrid', 'España', '28001', 'admin', true, true, NOW(), NOW()),
(gen_random_uuid(), 'maria.garcia@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'María', 'García', '+34-600-000-002', '1990-05-15', 'female', 'Avenida de la Paz 123', 'Madrid', 'Madrid', 'España', '28002', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'carlos.lopez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Carlos', 'López', '+34-600-000-003', '1985-08-22', 'male', 'Calle Mayor 45', 'Barcelona', 'Cataluña', 'España', '08001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'ana.martinez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Ana', 'Martínez', '+34-600-000-004', '1992-03-10', 'female', 'Plaza España 67', 'Valencia', 'Valencia', 'España', '46001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'david.rodriguez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'David', 'Rodríguez', '+34-600-000-005', '1988-11-30', 'male', 'Calle Libertad 89', 'Sevilla', 'Andalucía', 'España', '41001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'laura.sanchez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Laura', 'Sánchez', '+34-600-000-006', '1995-07-18', 'female', 'Avenida Constitución 12', 'Bilbao', 'País Vasco', 'España', '48001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'miguel.fernandez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Miguel', 'Fernández', '+34-600-000-007', '1987-12-05', 'male', 'Calle Sol 34', 'Zaragoza', 'Aragón', 'España', '50001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'elena.gomez@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Elena', 'Gómez', '+34-600-000-008', '1991-04-25', 'female', 'Plaza Mayor 56', 'Málaga', 'Andalucía', 'España', '29001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'javier.ruiz@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Javier', 'Ruiz', '+34-600-000-009', '1989-09-14', 'male', 'Calle Nueva 78', 'Murcia', 'Murcia', 'España', '30001', 'user', true, true, NOW(), NOW()),
(gen_random_uuid(), 'sofia.torres@email.com', '$2b$10$rQZ8kqVqJQZ8kqVqJQZ8kOuKqVqJQZ8kqVqJQZ8kqVqJQZ8kqVqJQ', 'Sofía', 'Torres', '+34-600-000-010', '1993-06-08', 'female', 'Avenida Central 90', 'Palma', 'Baleares', 'España', '07001', 'user', true, true, NOW(), NOW());

-- Insertar hospitales
INSERT INTO hospitals (id, name, address, city, state, country, postal_code, phone, email, hospital_type, trauma_center_level, bed_capacity, license_number, coordinates, is_active, created_at, updated_at) VALUES
(gen_random_uuid(), 'Hospital General de Madrid', 'Calle Doctor Esquerdo 46', 'Madrid', 'Madrid', 'España', '28007', '+34-91-586-8000', 'info@hgm.es', 'General', 'Nivel I', 800, 'HOS-MAD-001', POINT(40.4168, -3.7038), true, NOW(), NOW()),
(gen_random_uuid(), 'Hospital Clínic Barcelona', 'Carrer de Villarroel 170', 'Barcelona', 'Cataluña', 'España', '08036', '+34-93-227-5400', 'info@clinic.cat', 'Universitario', 'Nivel I', 700, 'HOS-BCN-001', POINT(41.3851, 2.1734), true, NOW(), NOW()),
(gen_random_uuid(), 'Hospital La Fe Valencia', 'Avinguda de Fernando Abril Martorell 106', 'Valencia', 'Valencia', 'España', '46026', '+34-96-124-4000', 'info@lafe.es', 'Universitario', 'Nivel II', 900, 'HOS-VAL-001', POINT(39.4699, -0.3763), true, NOW(), NOW());

-- Insertar bancos de sangre
INSERT INTO blood_banks (id, name, address, city, state, country, postal_code, phone, email, storage_capacity, operating_hours, license_number, coordinates, is_active, created_at, updated_at) VALUES
(gen_random_uuid(), 'Centro de Transfusión Madrid', 'Calle O Donnell 53', 'Madrid', 'Madrid', 'España', '28009', '+34-91-301-0300', 'madrid@centrotransfusion.es', 5000, 'L-V: 8:00-20:00, S: 9:00-14:00', 'CTM-001', POINT(40.4168, -3.7038), true, NOW(), NOW()),
(gen_random_uuid(), 'Banco de Sangre Barcelona', 'Passeig Taulat 106', 'Barcelona', 'Cataluña', 'España', '08005', '+34-93-483-0300', 'barcelona@bancosangre.cat', 4500, 'L-V: 7:30-19:30, S: 8:00-13:00', 'BSB-001', POINT(41.3851, 2.1734), true, NOW(), NOW()),
(gen_random_uuid(), 'Centro Hematológico Valencia', 'Carrer de Xàtiva 30', 'Valencia', 'Valencia', 'España', '46002', '+34-96-315-5000', 'valencia@hematologico.es', 3500, 'L-V: 8:00-19:00, S: 9:00-13:00', 'CHV-001', POINT(39.4699, -0.3763), true, NOW(), NOW());

-- Insertar donantes (usando los IDs de usuarios existentes)
INSERT INTO donors (id, user_id, blood_type_id, eligibility_status, total_donations, last_donation_date, next_eligible_date, height, weight, medical_conditions, medications, emergency_contact_name, emergency_contact_phone, eligibility_notes, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    u.id,
    (ARRAY[1,2,3,4,5,6,7,8])[floor(random() * 8 + 1)],
    'eligible',
    floor(random() * 20 + 1)::integer,
    CURRENT_DATE - INTERVAL '3 months',
    CURRENT_DATE + INTERVAL '3 months',
    160 + random() * 40,
    50 + random() * 50,
    'Ninguna condición médica relevante',
    'Ninguna medicación regular',
    'Contacto Emergencia',
    '+34-600-999-999',
    'Donante regular en buen estado de salud',
    NOW(),
    NOW()
FROM users u WHERE u.role = 'user' LIMIT 8;

-- Insertar unidades de sangre
INSERT INTO blood_units (id, unit_number, donor_id, blood_type_id, blood_bank_id, collection_date, expiration_date, volume_ml, status, test_status, storage_location, test_results, notes, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'UNIT-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0'),
    d.id,
    d.blood_type_id,
    bb.id,
    CURRENT_DATE - INTERVAL '1 week',
    CURRENT_DATE + INTERVAL '35 days',
    450,
    'available',
    'passed',
    'Refrigerador A-' || (ROW_NUMBER() OVER()),
    '{"HIV": "negative", "Hepatitis_B": "negative", "Hepatitis_C": "negative", "Syphilis": "negative"}'::jsonb,
    'Unidad de sangre en perfecto estado',
    NOW(),
    NOW()
FROM donors d
CROSS JOIN blood_banks bb
LIMIT 50;

-- Insertar solicitudes de sangre urgentes
INSERT INTO blood_requests (id, request_number, hospital_id, requester_id, blood_type_id, units_requested, units_fulfilled, urgency_level, status, required_by_date, medical_indication, special_requirements, search_radius_km, max_search_radius_km, notes, created_at, updated_at)
SELECT 
    gen_random_uuid(),
    'REQ-' || LPAD((ROW_NUMBER() OVER())::text, 6, '0'),
    h.id,
    u.id,
    (ARRAY[1,2,3,4,5,6,7,8])[floor(random() * 8 + 1)],
    floor(random() * 5 + 1)::integer,
    0,
    (ARRAY['critical', 'urgent', 'routine'])[floor(random() * 3 + 1)],
    'pending',
    CURRENT_DATE + INTERVAL '2 days',
    'Cirugía de emergencia',
    'Sangre compatible y reciente',
    50,
    100,
    'Solicitud urgente para paciente crítico',
    NOW(),
    NOW()
FROM hospitals h
CROSS JOIN users u
WHERE u.role = 'user'
LIMIT 10;

-- Insertar alertas de emergencia
INSERT INTO emergency_alerts (id, request_id, created_by, message, alert_level, target_audience, geographic_scope, center_coordinates, radius_km, is_active, expires_at, created_at)
SELECT 
    gen_random_uuid(),
    br.id,
    br.requester_id,
    'URGENTE: Se necesita sangre tipo ' || bt.type || ' para cirugía de emergencia. Donantes compatibles, por favor acudan al centro más cercano.',
    'critical',
    'donors',
    'regional',
    POINT(40.4168, -3.7038),
    100,
    true,
    NOW() + INTERVAL '24 hours',
    NOW()
FROM blood_requests br
JOIN blood_types bt ON br.blood_type_id = bt.id
WHERE br.urgency_level = 'critical'
LIMIT 5;
