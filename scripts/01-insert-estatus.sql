-- Insertar estados necesarios para el sistema de donantes
-- Si ya existen, no se duplicarán gracias a ON CONFLICT

INSERT INTO estatus (nombre) VALUES
  ('candidato'),
  ('donante_calificado'),
  ('diferido_temporal'),
  ('no_elegible')
ON CONFLICT DO NOTHING;
