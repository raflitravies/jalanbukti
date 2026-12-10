CREATE TABLE revoked_tokens (
                                jti        VARCHAR(64) PRIMARY KEY,
                                expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_revoked_tokens_expires ON revoked_tokens (expires_at);

CREATE TABLE audit_logs (
                            id          UUID PRIMARY KEY,
                            actor_id    UUID NOT NULL REFERENCES users (id),
                            action      VARCHAR(50) NOT NULL,
                            target_type VARCHAR(30) NOT NULL,
                            target_id   UUID,
                            description TEXT NOT NULL,
                            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);