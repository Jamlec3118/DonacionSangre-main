-- Migración completa a la nueva estructura de base de datos
-- Adaptado de SQL Server a PostgreSQL
-- Fecha: 2025-01-23

-- Limpiar tablas existentes
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.donors CASCADE;
DROP TABLE IF EXISTS public.blood_banks CASCADE;
DROP TABLE IF EXISTS public.blood_units CASCADE;
DROP TABLE IF EXISTS public.blood_requests CASCADE;
DROP TABLE IF EXISTS public.emergency_alerts CASCADE;
DROP TABLE IF EXISTS public.hospitals CASCADE;

-- Crear tablas de catálogo
CREATE TABLE public.estatus (
    estatus_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE public.tipo_sangre (
    tipo_sangre_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE public.tipo_producto (
    tipo_producto_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion VARCHAR(300),
    activo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE public.tipo_movimiento (
    tipo_movimiento_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE public.tipo_muestra (
    tipo_muestra_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE public.tipo_prueba (
    tipo_prueba_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    es_obligatorio VARCHAR(50) NOT NULL,
    es_infecciosa VARCHAR(50) NOT NULL,
    descripcion VARCHAR(300),
    activo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE public.tipo_solicitante (
    tipo_solicitante_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

-- Crear tablas principales
CREATE TABLE public.banco (
    banco_id SERIAL PRIMARY KEY,
    rnc VARCHAR(20),
    nombre VARCHAR(50) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    direccion VARCHAR(120),
    provincia VARCHAR(60),
    coordenadas VARCHAR(80),
    num_contacto VARCHAR(30),
    url VARCHAR(120),
    correo VARCHAR(120),
    horario VARCHAR(80)
);

CREATE TABLE public.paciente (
    paciente_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    edad INTEGER,
    num_identificacion VARCHAR(40),
    num_contacto VARCHAR(30),
    tipo_sangre_id INTEGER NOT NULL REFERENCES public.tipo_sangre(tipo_sangre_id),
    diagnostico VARCHAR(300),
    hospital VARCHAR(120)
);

CREATE TABLE public.solicitante (
    solicitante_id SERIAL PRIMARY KEY,
    tipo_solicitante_id INTEGER NOT NULL REFERENCES public.tipo_solicitante(tipo_solicitante_id),
    nombre VARCHAR(50) NOT NULL,
    edad INTEGER,
    num_identificacion VARCHAR(40),
    num_contacto VARCHAR(30),
    correo VARCHAR(120),
    paciente_id INTEGER REFERENCES public.paciente(paciente_id),
    hospital VARCHAR(120),
    activo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE public.campana (
    campana_id SERIAL PRIMARY KEY,
    banco_id INTEGER NOT NULL REFERENCES public.banco(banco_id),
    titulo VARCHAR(50) NOT NULL,
    descripcion VARCHAR(300),
    fecha_inicio TIMESTAMP NOT NULL,
    fecha_fin TIMESTAMP NOT NULL,
    ubicacion VARCHAR(50),
    objetivo VARCHAR(300),
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

CREATE TABLE public.candidato (
    candidato_id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    edad INTEGER,
    num_identificacion VARCHAR(40),
    num_contacto VARCHAR(30),
    tipo_sangre_id INTEGER NOT NULL REFERENCES public.tipo_sangre(tipo_sangre_id),
    coordenadas VARCHAR(80),
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

CREATE TABLE public.donante (
    donante_id SERIAL PRIMARY KEY,
    candidato_id INTEGER NOT NULL REFERENCES public.candidato(candidato_id),
    primer_donacion VARCHAR(50),
    ultima_donacion VARCHAR(50),
    total_donaciones INTEGER NOT NULL DEFAULT 0,
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

CREATE TABLE public.unidad_sangre (
    unidad_id SERIAL PRIMARY KEY,
    tipo_sangre_id INTEGER NOT NULL REFERENCES public.tipo_sangre(tipo_sangre_id),
    tipo_producto_id INTEGER NOT NULL REFERENCES public.tipo_producto(tipo_producto_id),
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id),
    paciente_usado_id INTEGER REFERENCES public.paciente(paciente_id),
    fecha_usada TIMESTAMP,
    fecha_extraccion TIMESTAMP NOT NULL,
    fecha_caducidad TIMESTAMP
);

CREATE TABLE public.solicitud (
    solicitud_id SERIAL PRIMARY KEY,
    solicitante_id INTEGER NOT NULL REFERENCES public.solicitante(solicitante_id),
    paciente_id INTEGER REFERENCES public.paciente(paciente_id),
    tipo_req VARCHAR(50) NOT NULL,
    cantidad_req INTEGER NOT NULL,
    fecha_creada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_limite TIMESTAMP
);

CREATE TABLE public.solicitud_banco (
    solicitud_banco_id SERIAL PRIMARY KEY,
    banco_id INTEGER NOT NULL REFERENCES public.banco(banco_id),
    solicitud_id INTEGER NOT NULL REFERENCES public.solicitud(solicitud_id),
    estado_asignacion VARCHAR(50) NOT NULL,
    cantidad_comprometida INTEGER NOT NULL DEFAULT 0,
    cantidad_despachada INTEGER NOT NULL DEFAULT 0,
    prioridad VARCHAR(50),
    fecha_asignada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP,
    notas VARCHAR(300)
);

CREATE TABLE public.participacion (
    partil_id SERIAL PRIMARY KEY,
    campana_id INTEGER NOT NULL REFERENCES public.campana(campana_id),
    donante_id INTEGER NOT NULL REFERENCES public.donante(donante_id),
    fecha TIMESTAMP NOT NULL,
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

CREATE TABLE public.donacion (
    donacion_id SERIAL PRIMARY KEY,
    banco_id INTEGER NOT NULL REFERENCES public.banco(banco_id),
    donante_id INTEGER NOT NULL REFERENCES public.donante(donante_id),
    fecha TIMESTAMP NOT NULL,
    observaciones VARCHAR(300),
    resultado VARCHAR(50)
);

CREATE TABLE public.historial_donaciones (
    historial_id SERIAL PRIMARY KEY,
    donante_id INTEGER NOT NULL REFERENCES public.donante(donante_id),
    fecha_donacion TIMESTAMP NOT NULL,
    banco_id INTEGER NOT NULL REFERENCES public.banco(banco_id),
    unidad_sangre VARCHAR(50) NOT NULL,
    observaciones VARCHAR(300)
);

CREATE TABLE public.muestras (
    muestra_id SERIAL PRIMARY KEY,
    candidato_id INTEGER NOT NULL REFERENCES public.candidato(candidato_id),
    tipo_muestra_id INTEGER NOT NULL REFERENCES public.tipo_muestra(tipo_muestra_id),
    fecha_extraccion TIMESTAMP NOT NULL,
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

CREATE TABLE public.prueba (
    prueba_id SERIAL PRIMARY KEY,
    muestra_id INTEGER NOT NULL REFERENCES public.muestras(muestra_id),
    tipo_prueba_id INTEGER NOT NULL REFERENCES public.tipo_prueba(tipo_prueba_id),
    fecha_prueba TIMESTAMP NOT NULL,
    resultado VARCHAR(50),
    observaciones VARCHAR(300)
);

CREATE TABLE public.movimiento_inventario (
    movimiento_id SERIAL PRIMARY KEY,
    tipo_movimiento_id INTEGER NOT NULL REFERENCES public.tipo_movimiento(tipo_movimiento_id),
    unidad_id INTEGER NOT NULL REFERENCES public.unidad_sangre(unidad_id),
    cantidad INTEGER NOT NULL,
    motivo VARCHAR(300),
    fecha_movimiento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.notificaciones (
    notif_id SERIAL PRIMARY KEY,
    mensaje VARCHAR(50),
    medio VARCHAR(50),
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estatus_id INTEGER NOT NULL REFERENCES public.estatus(estatus_id)
);

-- Sistema de usuarios con autenticación segura
CREATE TABLE public.usuarios (
    usuario_id SERIAL PRIMARY KEY,
    nombre_usuario VARCHAR(80) NOT NULL UNIQUE,
    hash_password VARCHAR(255) NOT NULL,
    salt VARCHAR(255) NOT NULL,
    rol VARCHAR(40),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN NOT NULL DEFAULT true
);

-- Insertar datos de catálogo
INSERT INTO public.estatus (nombre) VALUES
    ('PreScreen'), ('En_analisis'), ('Apta'), ('NoApta'),
    ('Apto'), ('NoApto'), ('Activo'), ('Reservada'),
    ('Disponible'), ('Usada'), ('Vencida'), ('Desechada');

INSERT INTO public.tipo_sangre (nombre) VALUES
    ('A+'), ('A-'), ('B+'), ('B-'), ('AB+'), ('AB-'), ('O+'), ('O-');

INSERT INTO public.tipo_producto (nombre, descripcion, activo) VALUES
    ('Sangre Total', 'Unidad completa de sangre', true),
    ('Glóbulos Rojos', 'Concentrado de glóbulos rojos', true),
    ('Plasma', 'Plasma fresco congelado', true),
    ('Plaquetas', 'Concentrado de plaquetas', true);

INSERT INTO public.tipo_movimiento (nombre) VALUES
    ('Entrada'), ('Salida'), ('Transferencia'), ('Descarte');

INSERT INTO public.tipo_muestra (nombre) VALUES
    ('Sangre'), ('Plasma'), ('Suero');

INSERT INTO public.tipo_prueba (nombre, es_obligatorio, es_infecciosa, descripcion, activo) VALUES
    ('VIH', 'Si', 'Si', 'Prueba de detección de VIH', true),
    ('Hepatitis B', 'Si', 'Si', 'Prueba de detección de Hepatitis B', true),
    ('Hepatitis C', 'Si', 'Si', 'Prueba de detección de Hepatitis C', true),
    ('Sífilis', 'Si', 'Si', 'Prueba de detección de Sífilis', true),
    ('Chagas', 'Si', 'Si', 'Prueba de detección de Chagas', true);

INSERT INTO public.tipo_solicitante (nombre) VALUES
    ('Hospital'), ('Clínica'), ('Centro Médico'), ('Particular');

-- Crear vistas útiles
CREATE OR REPLACE VIEW public.vw_inventario_disponible AS
SELECT 
    u.unidad_id,
    b.nombre AS banco,
    ts.nombre AS tipo_sangre,
    tp.nombre AS producto,
    u.fecha_extraccion,
    u.fecha_caducidad,
    u.estatus_id
FROM public.unidad_sangre u
JOIN public.banco b ON b.banco_id = u.tipo_sangre_id -- Nota: Necesita corrección en el esquema original
JOIN public.tipo_sangre ts ON ts.tipo_sangre_id = u.tipo_sangre_id
JOIN public.tipo_producto tp ON tp.tipo_producto_id = u.tipo_producto_id
WHERE u.estatus_id IN (
    SELECT estatus_id FROM public.estatus WHERE nombre IN ('Disponible','Reservada')
);

CREATE OR REPLACE VIEW public.vw_donante_resumen AS
SELECT 
    d.donante_id,
    c.candidato_id,
    c.nombre,
    c.tipo_sangre_id,
    d.primer_donacion,
    d.ultima_donacion,
    d.total_donaciones,
    d.estatus_id
FROM public.donante d
JOIN public.candidato c ON c.candidato_id = d.candidato_id;

-- Crear índices para mejorar rendimiento
CREATE INDEX idx_unidad_sangre_tipo ON public.unidad_sangre(tipo_sangre_id);
CREATE INDEX idx_unidad_sangre_estatus ON public.unidad_sangre(estatus_id);
CREATE INDEX idx_solicitud_fecha ON public.solicitud(fecha_creada);
CREATE INDEX idx_donante_candidato ON public.donante(candidato_id);
CREATE INDEX idx_candidato_tipo_sangre ON public.candidato(tipo_sangre_id);
