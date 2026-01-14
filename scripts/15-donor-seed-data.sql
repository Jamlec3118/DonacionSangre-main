-- Seed data for Donor Role
-- Creates demo donor user and sample data

-- Create donor demo user
INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion)
VALUES (
  'donante',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- Hash for "donante123"
  'bcrypt_salt_included_in_hash', -- Salt is included in bcrypt hash, this is just for schema compliance
  'donante',
  true,
  CURRENT_TIMESTAMP
) ON CONFLICT (nombre_usuario) DO NOTHING;

-- Ensure estatus records exist before using them
INSERT INTO estatus (nombre) VALUES ('activo') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('inactivo') ON CONFLICT DO NOTHING;
INSERT INTO estatus (nombre) VALUES ('pendiente') ON CONFLICT DO NOTHING;

-- Get the usuario_id for the donor user
DO $$
DECLARE
  donor_user_id INTEGER;
  donor_candidate_id INTEGER;
  donor_id INTEGER;
  active_status_id INTEGER;
  first_banco_id INTEGER;
BEGIN
  SELECT usuario_id INTO donor_user_id FROM usuarios WHERE nombre_usuario = 'donante';
  
  -- Get or create active status
  SELECT estatus_id INTO active_status_id FROM estatus WHERE nombre = 'activo' LIMIT 1;
  
  -- If no active status exists, use the first available status
  IF active_status_id IS NULL THEN
    SELECT estatus_id INTO active_status_id FROM estatus LIMIT 1;
  END IF;
  
  -- Create candidato entry
  INSERT INTO candidato (nombre, num_identificacion, edad, tipo_sangre_id, num_contacto, coordenadas, estatus_id)
  VALUES (
    'Juan Donante Demo',
    '001-0000001-0',
    28,
    1, -- O+
    '809-555-0001',
    '18.4861,-69.9312',
    active_status_id
  )
  RETURNING candidato_id INTO donor_candidate_id;
  
  -- Create donante entry
  INSERT INTO donante (candidato_id, total_donaciones, primer_donacion, ultima_donacion, estatus_id, ubicacion, disponibilidad, usuario_id)
  VALUES (
    donor_candidate_id,
    0, -- Start with 0 donations, will update if we can create donation records
    NULL,
    NULL,
    active_status_id,
    'Santo Domingo, DN',
    'disponible',
    donor_user_id
  )
  RETURNING donante_id INTO donor_id;
  
  -- Only create donation history if a banco exists
  SELECT banco_id INTO first_banco_id FROM banco LIMIT 1;
  
  IF first_banco_id IS NOT NULL THEN
    -- Create donation history
    INSERT INTO donacion (donante_id, banco_id, fecha, resultado, observaciones)
    VALUES
      (donor_id, first_banco_id, '2023-01-15', 'exitosa', 'Primera donación exitosa'),
      (donor_id, first_banco_id, '2023-07-20', 'exitosa', 'Segunda donación sin complicaciones'),
      (donor_id, first_banco_id, '2024-11-20', 'exitosa', 'Última donación registrada');
    
    -- Update donante with donation counts
    UPDATE donante 
    SET total_donaciones = 3,
        primer_donacion = '2023-01-15',
        ultima_donacion = '2024-11-20'
    WHERE donante_id = donor_id;
  END IF;
END $$;
