CREATE EXTENSION IF NOT EXISTS postgis;

-- Geography column and indexes for Pin
ALTER TABLE "Pin" ADD COLUMN IF NOT EXISTS location_geog geography(POINT, 4326);

UPDATE "Pin"
SET location_geog = ST_SetSRID(ST_MakePoint("lng","lat"), 4326)::geography
WHERE location_geog IS NULL;

CREATE INDEX IF NOT EXISTS idx_pins_location ON "Pin" USING GIST (location_geog);
CREATE INDEX IF NOT EXISTS idx_maps_tags ON "Map" USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_pins_tags ON "Pin" USING GIN (tags);

-- Trigger to maintain Map.pinCount
CREATE OR REPLACE FUNCTION update_map_pin_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE "Map" SET "pinCount" = "pinCount" + 1 WHERE id = NEW."mapId";
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE "Map" SET "pinCount" = GREATEST(0, "pinCount" - 1) WHERE id = OLD."mapId";
  END IF;
  RETURN NULL;
END; $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_pin_count ON "Pin";
CREATE TRIGGER trg_update_pin_count
AFTER INSERT OR DELETE ON "Pin"
FOR EACH ROW EXECUTE FUNCTION update_map_pin_count();


