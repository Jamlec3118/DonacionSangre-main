-- Migración para sistema completo de elegibilidad de donantes
-- Agrega campos de estado, cuestionario de salud, y sistema de citas

-- 1. Agregar campos de elegibilidad a la tabla donante
ALTER TABLE donante 
ADD COLUMN IF NOT EXISTS estado_donante VARCHAR(50) DEFAULT 'candidato',
ADD COLUMN IF NOT EXISTS fecha_ultima_donacion DATE,
ADD COLUMN IF NOT EXISTS proxima_fecha_elegible DATE,
ADD COLUMN IF NOT EXISTS razon_diferimiento TEXT,
ADD COLUMN IF NOT EXISTS fecha_diferimiento DATE,
ADD COLUMN IF NOT EXISTS consentimiento_notificaciones BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS preferencias_notificacion JSONB DEFAULT '{"email": true, "sms": false, "push": true}'::jsonb;

-- 2. Crear tabla de cuestionario de salud
CREATE TABLE IF NOT EXISTS cuestionario_salud (
  cuestionario_id SERIAL PRIMARY KEY,
  donante_id INTEGER REFERENCES donante(donante_id) ON DELETE CASCADE,
  fecha_completado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  peso_kg DECIMAL(5,2),
  presion_arterial VARCHAR(20),
  temperatura_celsius DECIMAL(4,2),
  pulso_bpm INTEGER,
  hemoglobina_gdl DECIMAL(4,2),
  -- Preguntas de elegibilidad (true = sí, false = no)
  enfermedad_reciente BOOLEAN DEFAULT false,
  medicamentos_actuales BOOLEAN DEFAULT false,
  cirugias_recientes BOOLEAN DEFAULT false,
  tatuajes_recientes BOOLEAN DEFAULT false,
  viajes_recientes BOOLEAN DEFAULT false,
  embarazo_actual BOOLEAN DEFAULT false,
  -- Detalles adicionales
  detalles_salud JSONB,
  evaluado_por VARCHAR(100),
  aprobado BOOLEAN DEFAULT false,
  notas_evaluacion TEXT,
  CONSTRAINT chk_peso CHECK (peso_kg >= 50),
  CONSTRAINT chk_temperatura CHECK (temperatura_celsius BETWEEN 36.0 AND 37.5)
);

-- 3. Crear tabla de citas de donación
CREATE TABLE IF NOT EXISTS cita_donacion (
  cita_id SERIAL PRIMARY KEY,
  donante_id INTEGER REFERENCES donante(donante_id) ON DELETE CASCADE,
  banco_id INTEGER REFERENCES banco(banco_id),
  fecha_hora TIMESTAMP NOT NULL,
  tipo_producto_id INTEGER REFERENCES tipo_producto(tipo_producto_id),
  estado_cita VARCHAR(50) DEFAULT 'programada',
  motivo_cancelacion TEXT,
  recordatorio_enviado BOOLEAN DEFAULT false,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notas TEXT,
  CONSTRAINT chk_estado_cita CHECK (estado_cita IN ('programada', 'confirmada', 'completada', 'cancelada', 'no_asistio'))
);

-- 4. Crear tabla de alertas urgentes
CREATE TABLE IF NOT EXISTS alerta_urgente (
  alerta_id SERIAL PRIMARY KEY,
  tipo_sangre_id INTEGER REFERENCES tipo_sangre(tipo_sangre_id),
  banco_id INTEGER REFERENCES banco(banco_id),
  solicitud_id INTEGER REFERENCES solicitud_sangre(solicitud_id),
  titulo VARCHAR(200) NOT NULL,
  mensaje TEXT NOT NULL,
  nivel_urgencia VARCHAR(20) DEFAULT 'alta',
  ciudad VARCHAR(100),
  provincia VARCHAR(100),
  radio_km INTEGER DEFAULT 50,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_expiracion TIMESTAMP,
  activa BOOLEAN DEFAULT true,
  cantidad_necesaria INTEGER DEFAULT 1,
  CONSTRAINT chk_nivel_urgencia CHECK (nivel_urgencia IN ('critica', 'alta', 'media'))
);

-- 5. Crear tabla de respuestas a alertas
CREATE TABLE IF NOT EXISTS respuesta_alerta (
  respuesta_id SERIAL PRIMARY KEY,
  alerta_id INTEGER REFERENCES alerta_urgente(alerta_id) ON DELETE CASCADE,
  donante_id INTEGER REFERENCES donante(donante_id) ON DELETE CASCADE,
  respuesta VARCHAR(20) NOT NULL,
  fecha_respuesta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cita_id INTEGER REFERENCES cita_donacion(cita_id),
  notas TEXT,
  CONSTRAINT chk_respuesta CHECK (respuesta IN ('aceptada', 'rechazada', 'pendiente')),
  UNIQUE(alerta_id, donante_id)
);

-- 6. Crear tabla de consentimientos
CREATE TABLE IF NOT EXISTS consentimiento_donante (
  consentimiento_id SERIAL PRIMARY KEY,
  donante_id INTEGER REFERENCES donante(donante_id) ON DELETE CASCADE,
  tipo_consentimiento VARCHAR(100) NOT NULL,
  aceptado BOOLEAN NOT NULL,
  fecha_consentimiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  version_documento VARCHAR(20),
  ip_address INET,
  firma_digital TEXT
);

-- 7. Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_donante_estado ON donante(estado_donante);
CREATE INDEX IF NOT EXISTS idx_donante_elegibilidad ON donante(proxima_fecha_elegible);
CREATE INDEX IF NOT EXISTS idx_cita_fecha ON cita_donacion(fecha_hora);
CREATE INDEX IF NOT EXISTS idx_cita_estado ON cita_donacion(estado_cita);
CREATE INDEX IF NOT EXISTS idx_alerta_activa ON alerta_urgente(activa, fecha_expiracion);
CREATE INDEX IF NOT EXISTS idx_alerta_ubicacion ON alerta_urgente(ciudad, provincia);
CREATE INDEX IF NOT EXISTS idx_respuesta_alerta ON respuesta_alerta(alerta_id, donante_id);

-- 8. Crear función para calcular próxima fecha elegible (3 meses después de última donación)
CREATE OR REPLACE FUNCTION calcular_proxima_fecha_elegible(ultima_donacion DATE)
RETURNS DATE AS $$
BEGIN
  IF ultima_donacion IS NULL THEN
    RETURN CURRENT_DATE;
  END IF;
  RETURN ultima_donacion + INTERVAL '3 months';
END;
$$ LANGUAGE plpgsql;

-- 9. Crear función para verificar elegibilidad
CREATE OR REPLACE FUNCTION verificar_elegibilidad_donante(p_donante_id INTEGER)
RETURNS TABLE(
  elegible BOOLEAN,
  razon TEXT,
  proxima_fecha DATE
) AS $$
DECLARE
  v_estado VARCHAR(50);
  v_ultima_donacion DATE;
  v_proxima_fecha DATE;
BEGIN
  SELECT estado_donante, fecha_ultima_donacion, proxima_fecha_elegible
  INTO v_estado, v_ultima_donacion, v_proxima_fecha
  FROM donante
  WHERE donante_id = p_donante_id;

  -- No elegible si no es donante calificado
  IF v_estado = 'no_elegible' THEN
    RETURN QUERY SELECT false, 'No elegible para donar'::TEXT, NULL::DATE;
    RETURN;
  END IF;

  -- Diferido temporal
  IF v_estado = 'diferido_temporal' THEN
    RETURN QUERY SELECT false, 'Diferido temporalmente'::TEXT, v_proxima_fecha;
    RETURN;
  END IF;

  -- Verificar intervalo de 3 meses
  IF v_ultima_donacion IS NOT NULL AND CURRENT_DATE < calcular_proxima_fecha_elegible(v_ultima_donacion) THEN
    RETURN QUERY SELECT 
      false, 
      'Debe esperar 3 meses desde la última donación'::TEXT,
      calcular_proxima_fecha_elegible(v_ultima_donacion);
    RETURN;
  END IF;

  -- Elegible
  RETURN QUERY SELECT true, 'Elegible para donar'::TEXT, CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- 10. Agregar comentarios a las tablas
COMMENT ON TABLE cuestionario_salud IS 'Cuestionario de salud pre-donación para evaluar elegibilidad';
COMMENT ON TABLE cita_donacion IS 'Citas programadas para donaciones de sangre';
COMMENT ON TABLE alerta_urgente IS 'Alertas urgentes de necesidad de sangre enviadas a donantes compatibles';
COMMENT ON TABLE respuesta_alerta IS 'Respuestas de donantes a alertas urgentes';
COMMENT ON TABLE consentimiento_donante IS 'Registro de consentimientos firmados por donantes';
