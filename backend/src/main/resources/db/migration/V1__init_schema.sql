-- 1. USERS
CREATE TABLE users (
                       id UUID PRIMARY KEY,
                       name VARCHAR(120) NOT NULL,
                       email VARCHAR(160) NOT NULL UNIQUE,
                       password_hash VARCHAR(255) NOT NULL,
                       role VARCHAR(30) NOT NULL,
                       active BOOLEAN NOT NULL DEFAULT TRUE,
                       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROJECTS
CREATE TABLE projects (
                          id UUID PRIMARY KEY,
                          project_code VARCHAR(50) NOT NULL UNIQUE,
                          name VARCHAR(200) NOT NULL,
                          description TEXT NOT NULL,
                          location VARCHAR(255) NOT NULL,
                          funding_source VARCHAR(150) NOT NULL,
                          budget NUMERIC(18, 2) NOT NULL,
                          contract_value NUMERIC(18, 2) NOT NULL,
                          start_date DATE NOT NULL,
                          end_date DATE NOT NULL,
                          publication_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                          data_origin VARCHAR(40) NOT NULL DEFAULT 'SIMULATED_DATA',
                          source_reference TEXT,
                          verification_note TEXT,
                          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. WORK ITEMS
CREATE TABLE work_items (
                            id UUID PRIMARY KEY,
                            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
                            code VARCHAR(30) NOT NULL,
                            name VARCHAR(200) NOT NULL,
                            description TEXT NOT NULL,
                            location_description VARCHAR(255),
                            planned_scope TEXT,
                            display_order INT NOT NULL DEFAULT 1,
                            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                            UNIQUE (project_id, code)
);

-- 4. CASES
CREATE TABLE cases (
                       id UUID PRIMARY KEY,
                       case_number VARCHAR(30) NOT NULL UNIQUE,
                       project_id UUID NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
                       work_item_id UUID NOT NULL REFERENCES work_items(id) ON DELETE RESTRICT,
                       reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                       institution_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                       title VARCHAR(200) NOT NULL,
                       description TEXT NOT NULL,
                       status VARCHAR(30) NOT NULL,
                       publication_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                       outcome VARCHAR(40),
                       closure_reason TEXT,
                       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                       closed_at TIMESTAMPTZ,
                       version BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_cases_project ON cases(project_id);
CREATE INDEX idx_cases_reporter ON cases(reporter_id);
CREATE INDEX idx_cases_institution ON cases(institution_id);
CREATE INDEX idx_cases_status ON cases(status);

-- 5. EVIDENCES
CREATE TABLE evidences (
                           id UUID PRIMARY KEY,
                           case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                           submitted_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                           file_name VARCHAR(255) NOT NULL,
                           stored_file_name VARCHAR(255) NOT NULL,
                           file_type VARCHAR(100) NOT NULL,
                           file_size BIGINT NOT NULL,
                           storage_bucket VARCHAR(120) NOT NULL,
                           storage_path VARCHAR(500) NOT NULL,
                           checksum VARCHAR(128) NOT NULL,
                           evidence_source VARCHAR(40) NOT NULL,
                           review_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                           visibility VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
                           publication_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                           description TEXT,
                           submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_evidences_case ON evidences(case_id);

-- 6. INSTITUTION RESPONSES
CREATE TABLE institution_responses (
                                       id UUID PRIMARY KEY,
                                       case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                                       institution_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                                       response_text TEXT NOT NULL,
                                       visibility VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
                                       publication_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                                       submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_inst_responses_case ON institution_responses(case_id);

-- 7. INFORMATION REQUESTS
CREATE TABLE information_requests (
                                      id UUID PRIMARY KEY,
                                      case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                                      requested_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                                      request_text TEXT NOT NULL,
                                      response_text TEXT,
                                      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
                                      requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                      responded_at TIMESTAMPTZ
);

CREATE INDEX idx_info_requests_case ON information_requests(case_id);

-- 8. REVIEWS
CREATE TABLE reviews (
                         id UUID PRIMARY KEY,
                         case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                         reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                         assessment TEXT NOT NULL,
                         findings TEXT NOT NULL,
                         recommendation TEXT,
                         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_case ON reviews(case_id);

-- 9. RESOLUTIONS (CORRECTIVE ACTIONS)
CREATE TABLE resolutions (
                             id UUID PRIMARY KEY,
                             case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                             institution_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                             description TEXT NOT NULL,
                             follow_up_evidence_id UUID REFERENCES evidences(id) ON DELETE RESTRICT,
                             submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                             reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_resolutions_case ON resolutions(case_id);

-- 10. CASE EVENTS (AUDIT TRAIL & TIMELINE)
CREATE TABLE case_events (
                             id UUID PRIMARY KEY,
                             case_id UUID NOT NULL REFERENCES cases(id) ON DELETE RESTRICT,
                             actor_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                             event_type VARCHAR(50) NOT NULL,
                             description TEXT NOT NULL,
                             previous_status VARCHAR(30),
                             new_status VARCHAR(30),
                             visibility VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
                             created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_case_events_case ON case_events(case_id);

-- 11. PUBLICATION DECISIONS
CREATE TABLE publication_decisions (
                                       id UUID PRIMARY KEY,
                                       reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
                                       target_type VARCHAR(30) NOT NULL,
                                       target_id UUID NOT NULL,
                                       decision VARCHAR(20) NOT NULL,
                                       reason TEXT NOT NULL,
                                       created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pub_decisions_target ON publication_decisions(target_type, target_id);