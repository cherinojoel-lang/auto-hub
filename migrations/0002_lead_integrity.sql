ALTER TABLE lead_inquiries ADD COLUMN vehicle_source_id TEXT;
ALTER TABLE lead_inquiries ADD COLUMN request_key TEXT;
ALTER TABLE lead_inquiries ADD COLUMN source TEXT;
ALTER TABLE lead_inquiries ADD COLUMN channel TEXT;
ALTER TABLE lead_inquiries ADD COLUMN landing_page TEXT;
ALTER TABLE lead_inquiries ADD COLUMN attribution TEXT;
ALTER TABLE lead_inquiries ADD COLUMN consent_record TEXT;
ALTER TABLE lead_inquiries ADD COLUMN sold_at TEXT;
ALTER TABLE lead_inquiries ADD COLUMN lost_reason TEXT;
CREATE UNIQUE INDEX lead_request ON lead_inquiries(request_key);
CREATE TABLE lead_events (id INTEGER PRIMARY KEY, lead_id TEXT NOT NULL REFERENCES lead_inquiries(id) ON DELETE CASCADE, status TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE lead_notifications (
 lead_id TEXT PRIMARY KEY REFERENCES lead_inquiries(id) ON DELETE CASCADE,
 state TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0,
 due INTEGER NOT NULL DEFAULT (unixepoch()), sent_at INTEGER, provider_id TEXT
);
CREATE INDEX notification_due ON lead_notifications(state,due);
CREATE TRIGGER enqueue_lead AFTER INSERT ON lead_inquiries BEGIN
 INSERT INTO lead_notifications(lead_id) VALUES(NEW.id);
 INSERT INTO lead_events(lead_id,status) VALUES(NEW.id,NEW.status);
END;
CREATE TRIGGER track_lead AFTER UPDATE OF status ON lead_inquiries WHEN NEW.status IS NOT OLD.status BEGIN
 SELECT CASE WHEN NEW.status IS NULL OR NEW.status NOT IN ('NEW','CONTACTED','QUALIFIED','APPOINTMENT','TEST_DRIVE','OFFER','SOLD','LOST') THEN RAISE(ABORT,'invalid status') END;
 INSERT INTO lead_events(lead_id,status) VALUES(NEW.id,NEW.status);
END;
