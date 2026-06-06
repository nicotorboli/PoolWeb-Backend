-- Imágenes hospedadas en Cloudinary: logo/banner del evento, imagen de la categoría
-- y foto del nominado. Nullable porque las filas existentes no tienen imagen.
ALTER TABLE evento      ADD COLUMN imagen_url VARCHAR(500);
ALTER TABLE poll        ADD COLUMN imagen_url VARCHAR(500);
ALTER TABLE option_item ADD COLUMN imagen_url VARCHAR(500);
