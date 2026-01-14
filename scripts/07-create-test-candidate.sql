-- Script para crear un candidato de prueba que NO está calificado
-- Este candidato puede solicitar evaluación

-- Primero, verificar si el usuario ya existe
DO $$
DECLARE
  v_usuario_id INTEGER;
BEGIN
  -- Crear usuario candidato si no existe
  IF NOT EXISTS (SELECT 1 FROM usuarios WHERE nombre_usuario = 'candidato1') THEN
    INSERT INTO usuarios (nombre_usuario, hash_password, salt, rol, activo, fecha_creacion)
    VALUES (
      'candidato1', 
      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
      '$2a$10$N9qo8uLOickgx2ZMRZoMye',
      'donante',
      true,
      NOW()
    );
    -- Contraseña: password123 (hasheada con bcrypt)
  END IF;
END $$;

-- Crear candidato y donante
DO $$
DECLARE
  v_usuario_id INTEGER;
  v_candidato_id INTEGER;
  v_tipo_sangre_id INTEGER;
  v_estatus_candidato_id INTEGER;
BEGIN
  -- Obtener usuario_id
  SELECT usuario_id INTO v_usuario_id
  FROM usuarios
  WHERE nombre_usuario = 'candidato1';

  -- Obtener tipo_sangre_id para O+
  SELECT tipo_sangre_id INTO v_tipo_sangre_id
  FROM tipo_sangre
  WHERE nombre = 'O+'
  LIMIT 1;

  -- Get estatus_id BEFORE inserting candidato
  -- Obtener estatus_id para 'candidato' (NOT calificado)
  SELECT estatus_id INTO v_estatus_candidato_id
  FROM estatus
  WHERE nombre = 'candidato'
  LIMIT 1;

  -- Si no existe el estatus 'candidato', usar el primer estatus disponible
  IF v_estatus_candidato_id IS NULL THEN
    SELECT estatus_id INTO v_estatus_candidato_id
    FROM estatus
    LIMIT 1;
  END IF;

  -- Include estatus_id in candidato INSERT
  -- Crear candidato si no existe (con estatus_id)
  IF NOT EXISTS (SELECT 1 FROM candidato WHERE nombre = 'Candidato Uno') THEN
    INSERT INTO candidato (
      nombre,
      edad,
      tipo_sangre_id,
      num_contacto,
      num_identificacion,
      estatus_id
    ) VALUES (
      'Candidato Uno',
      25,
      v_tipo_sangre_id,
      '8091234567',
      '001-1234567-8',
      v_estatus_candidato_id
    )
    RETURNING candidato_id INTO v_candidato_id;
  ELSE
    SELECT candidato_id INTO v_candidato_id
    FROM candidato
    WHERE nombre = 'Candidato Uno';
  END IF;

  -- Crear registro de donante con estatus 'candidato' (NO calificado)
  IF NOT EXISTS (SELECT 1 FROM donante WHERE usuario_id = v_usuario_id) THEN
    INSERT INTO donante (
      candidato_id,
      usuario_id,
      estatus_id,
      ubicacion,
      disponibilidad
    ) VALUES (
      v_candidato_id,
      v_usuario_id,
      v_estatus_candidato_id,
      'Santo Domingo',
      'disponible'
    );
  END IF;
END $$;

-- Mensaje de confirmación
SELECT 
  'Usuario candidato creado exitosamente' as mensaje,
  'Usuario: candidato1' as usuario,
  'Contraseña: password123' as contrasena,
  'Este candidato NO está calificado y puede solicitar evaluación' as nota;
