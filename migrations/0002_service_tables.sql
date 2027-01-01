-- Tabel warga, berita, dan pengumuman sudah dibuat melalui D1 Console.
CREATE TABLE IF NOT EXISTS jenis_pelayanan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama_pelayanan TEXT NOT NULL,
  deskripsi TEXT,
  persyaratan TEXT,
  aktif INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pengajuan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  warga_id INTEGER,
  jenis_pelayanan_id INTEGER,
  nomor_pengajuan TEXT NOT NULL UNIQUE,
  keperluan TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'menunggu'
    CHECK (status IN ('menunggu', 'diproses', 'selesai', 'ditolak')),
  catatan_operator TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (warga_id) REFERENCES warga(id),
  FOREIGN KEY (jenis_pelayanan_id) REFERENCES jenis_pelayanan(id)
);

CREATE TABLE IF NOT EXISTS aspirasi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT,
  isi TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru'
    CHECK (status IN ('baru', 'ditinjau', 'ditindaklanjuti', 'selesai')),
  tanggapan TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS akun_operator (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  peran TEXT NOT NULL DEFAULT 'operator',
  aktif INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  operator_id INTEGER,
  aksi TEXT NOT NULL,
  objek TEXT,
  objek_id INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (operator_id) REFERENCES akun_operator(id)
);

CREATE INDEX IF NOT EXISTS idx_pengajuan_status ON pengajuan(status);
CREATE INDEX IF NOT EXISTS idx_pengajuan_created_at ON pengajuan(created_at);
CREATE INDEX IF NOT EXISTS idx_aspirasi_status ON aspirasi(status);
