ALTER TABLE evento ADD COLUMN short_code VARCHAR(12) UNIQUE;

-- Generar shortCodes para eventos existentes (random alfanuméricos)
UPDATE evento
SET short_code = SUBSTR(MD5(RANDOM()::TEXT), 1, 8)
WHERE short_code IS NULL;

-- Una vez asignados, hacerla NOT NULL
ALTER TABLE evento ALTER COLUMN short_code SET NOT NULL;
