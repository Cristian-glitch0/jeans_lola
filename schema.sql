CREATE TABLE IF NOT EXISTS productos (
  referencia VARCHAR(50) NOT NULL,
  talla CHAR(2) NOT NULL,
  cantidad INT NOT NULL DEFAULT 0,
  PRIMARY KEY (referencia, talla)
);

CREATE OR REPLACE VIEW inventario_total AS
SELECT referencia,
  SUM(CASE WHEN talla='02' THEN cantidad ELSE 0 END) AS talla_02,
  SUM(CASE WHEN talla='04' THEN cantidad ELSE 0 END) AS talla_04,
  SUM(CASE WHEN talla='06' THEN cantidad ELSE 0 END) AS talla_06,
  SUM(CASE WHEN talla='08' THEN cantidad ELSE 0 END) AS talla_08,
  SUM(CASE WHEN talla='10' THEN cantidad ELSE 0 END) AS talla_10,
  SUM(CASE WHEN talla='12' THEN cantidad ELSE 0 END) AS talla_12,
  SUM(CASE WHEN talla='14' THEN cantidad ELSE 0 END) AS talla_14,
  SUM(CASE WHEN talla='16' THEN cantidad ELSE 0 END) AS talla_16,
  SUM(cantidad) AS total
FROM productos GROUP BY referencia;
