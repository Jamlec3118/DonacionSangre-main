-- Sample data for testing and demonstration

-- Insert sample hospitals
INSERT INTO hospitals (id, name, license_number, address, city, state, postal_code, phone, email, hospital_type, bed_capacity, coordinates) VALUES
(uuid_generate_v4(), 'Hospital Central de Madrid', 'HC-MAD-001', 'Calle de la Princesa, 2', 'Madrid', 'Madrid', '28008', '+34 91 727 7000', 'info@hospitalcentral.es', 'public', 800, POINT(-3.7038, 40.4168)),
(uuid_generate_v4(), 'Hospital Clínic de Barcelona', 'HC-BCN-001', 'Carrer de Villarroel, 170', 'Barcelona', 'Cataluña', '08036', '+34 93 227 5400', 'info@hospitalclinic.org', 'public', 700, POINT(2.1734, 41.3851)),
(uuid_generate_v4(), 'Hospital Universitario Virgen del Rocío', 'HU-SEV-001', 'Av. Manuel Siurot, s/n', 'Sevilla', 'Andalucía', '41013', '+34 95 501 2000', 'info@huvr.es', 'public', 1200, POINT(-5.9845, 37.3891));

-- Insert sample blood banks
INSERT INTO blood_banks (id, name, license_number, address, city, state, postal_code, phone, email, storage_capacity, coordinates) VALUES
(uuid_generate_v4(), 'Centro de Transfusión de Madrid', 'CT-MAD-001', 'Av. de la Complutense, 40', 'Madrid', 'Madrid', '28040', '+34 91 301 4500', 'info@ctmadrid.es', 5000, POINT(-3.7038, 40.4168)),
(uuid_generate_v4(), 'Banc de Sang i Teixits de Catalunya', 'BST-CAT-001', 'Passeig Taulat, 106-116', 'Barcelona', 'Cataluña', '08005', '+34 93 557 3500', 'info@bst.cat', 8000, POINT(2.1734, 41.3851)),
(uuid_generate_v4(), 'Centro Regional de Transfusión Sanguínea de Sevilla', 'CRT-AND-001', 'Av. de la Innovación, s/n', 'Sevilla', 'Andalucía', '41020', '+34 95 500 1200', 'info@crtsevilla.es', 3000, POINT(-5.9845, 37.3891));

-- Insert sample admin user
INSERT INTO users (id, email, password_hash, role, first_name, last_name, phone, is_active, email_verified) VALUES
(uuid_generate_v4(), 'admin@donablood.es', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VJWZp/K/K', 'system_admin', 'Administrador', 'Sistema', '+34 900 123 456', true, true);

-- Insert sample donors
INSERT INTO users (id, email, password_hash, role, first_name, last_name, phone, date_of_birth, gender, address, city, state, postal_code, is_active, email_verified) VALUES
(uuid_generate_v4(), 'juan.perez@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VJWZp/K/K', 'donor', 'Juan', 'Pérez', '+34 600 123 456', '1985-03-15', 'male', 'Calle Gran Vía, 25', 'Madrid', 'Madrid', '28013', true, true),
(uuid_generate_v4(), 'maria.garcia@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VJWZp/K/K', 'donor', 'María', 'García', '+34 600 234 567', '1990-07-22', 'female', 'Passeig de Gràcia, 100', 'Barcelona', 'Cataluña', '08008', true, true),
(uuid_generate_v4(), 'carlos.lopez@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VJWZp/K/K', 'donor', 'Carlos', 'López', '+34 600 345 678', '1988-11-10', 'male', 'Calle Sierpes, 45', 'Sevilla', 'Andalucía', '41004', true, true);

-- Link donors to donor profiles (this would be done after getting the user IDs)
-- Note: In a real application, you would use the actual UUIDs from the users table
