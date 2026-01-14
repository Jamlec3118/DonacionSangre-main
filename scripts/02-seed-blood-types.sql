-- Seed blood types with compatibility data
INSERT INTO blood_types (type, can_donate_to, can_receive_from) VALUES
('O-', ARRAY['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], ARRAY['O-']),
('O+', ARRAY['O+', 'A+', 'B+', 'AB+'], ARRAY['O-', 'O+']),
('A-', ARRAY['A-', 'A+', 'AB-', 'AB+'], ARRAY['O-', 'A-']),
('A+', ARRAY['A+', 'AB+'], ARRAY['O-', 'O+', 'A-', 'A+']),
('B-', ARRAY['B-', 'B+', 'AB-', 'AB+'], ARRAY['O-', 'B-']),
('B+', ARRAY['B+', 'AB+'], ARRAY['O-', 'O+', 'B-', 'B+']),
('AB-', ARRAY['AB-', 'AB+'], ARRAY['O-', 'A-', 'B-', 'AB-']),
('AB+', ARRAY['AB+'], ARRAY['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']);
