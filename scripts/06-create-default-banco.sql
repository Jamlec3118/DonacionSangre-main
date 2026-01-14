-- Create default blood bank
INSERT INTO banco (
  banco_id,
  nombre,
  direccion,
  provincia,
  num_contacto,
  correo,
  horario,
  tipo,
  rnc,
  url,
  coordenadas
) VALUES (
  1,
  'Banco de Sangre Central',
  'Av. Principal #123',
  'Santo Domingo',
  '809-555-0100',
  'contacto@bancosangre.do',
  'Lunes a Viernes: 8:00 AM - 5:00 PM, Sábados: 8:00 AM - 12:00 PM',
  'Público',
  '000-0000000-0',
  'https://bancosangre.do',
  '18.4861,-69.9312'
)
ON CONFLICT (banco_id) DO NOTHING;

-- Verify the bank was created
SELECT * FROM banco WHERE banco_id = 1;
