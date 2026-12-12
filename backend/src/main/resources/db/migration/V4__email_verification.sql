ALTER TABLE users
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN verification_token_hash VARCHAR(64),
    ADD COLUMN verification_expires_at TIMESTAMPTZ;

ALTER TABLE users
    ALTER COLUMN email_verified SET DEFAULT FALSE;

CREATE INDEX idx_users_verification_token_hash
    ON users (verification_token_hash)
    WHERE verification_token_hash IS NOT NULL;