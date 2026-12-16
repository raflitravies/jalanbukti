CREATE TABLE notifications (
                               id         UUID PRIMARY KEY,
                               user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
                               type       VARCHAR(50) NOT NULL,
                               title      VARCHAR(200) NOT NULL,
                               message    TEXT NOT NULL,
                               link       VARCHAR(255),
                               case_id    UUID REFERENCES cases (id) ON DELETE CASCADE,
                               read_at    TIMESTAMPTZ,
                               created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_created ON notifications (user_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications (user_id) WHERE read_at IS NULL;