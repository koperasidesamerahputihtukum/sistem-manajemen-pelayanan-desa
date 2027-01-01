PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS service_types (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  requirements_json TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS service_applications (
  id TEXT PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  service_type_id TEXT NOT NULL REFERENCES service_types(id),
  applicant_name TEXT NOT NULL,
  applicant_nik TEXT NOT NULL,
  applicant_phone TEXT NOT NULL,
  applicant_email TEXT,
  address TEXT NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'reviewing', 'needs_revision', 'approved', 'rejected', 'completed')),
  operator_note TEXT,
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS application_documents (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES service_applications(id) ON DELETE CASCADE,
  document_kind TEXT NOT NULL,
  object_key TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS news_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  cover_object_key TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS aspirations (
  id TEXT PRIMARY KEY,
  sender_name TEXT,
  sender_contact TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'reviewing', 'responded', 'closed')),
  private_note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS operator_users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES operator_users(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_applications_status_date
  ON service_applications(status, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_nik
  ON service_applications(applicant_nik);
CREATE INDEX IF NOT EXISTS idx_documents_application
  ON application_documents(application_id);
CREATE INDEX IF NOT EXISTS idx_news_status_date
  ON news_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_status_date
  ON announcements(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_aspirations_status_date
  ON aspirations(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_actor_date
  ON audit_logs(actor_user_id, created_at DESC);

INSERT OR IGNORE INTO service_types (id, code, name, description, requirements_json) VALUES
  ('svc-domicile', 'DOM', 'Surat Keterangan Domisili', 'Pengantar administrasi domisili penduduk.', '["KTP","Kartu Keluarga"]'),
  ('svc-business', 'SKU', 'Surat Keterangan Usaha', 'Keterangan kepemilikan atau kegiatan usaha.', '["KTP","Kartu Keluarga","Foto atau keterangan usaha"]'),
  ('svc-sktm', 'SKTM', 'Surat Keterangan Tidak Mampu', 'Pengantar sesuai persyaratan yang berlaku.', '["KTP","Kartu Keluarga","Surat pengantar RT/RW"]'),
  ('svc-skck', 'SKCK', 'Surat Pengantar SKCK', 'Pengantar untuk keperluan pengurusan SKCK.', '["KTP","Kartu Keluarga"]');
