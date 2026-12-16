ALTER TABLE cases ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS location_text VARCHAR(255);

ALTER TABLE cases ADD CONSTRAINT chk_cases_latitude
    CHECK (latitude IS NULL OR (latitude BETWEEN -90 AND 90));
ALTER TABLE cases ADD CONSTRAINT chk_cases_longitude
    CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180));
ALTER TABLE cases ADD CONSTRAINT chk_cases_coordinates_pair
    CHECK ((latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL));