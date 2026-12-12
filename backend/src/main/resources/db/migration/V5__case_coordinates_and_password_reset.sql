ALTER TABLE cases
    ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS reset_token_hash VARCHAR(128),
    ADD COLUMN IF NOT EXISTS reset_expires_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_users_reset_token_hash
    ON users (reset_token_hash)
    WHERE reset_token_hash IS NOT NULL;