import { readSession, response, validOrigin } from '../operator/_auth'

interface Env { DB?: any; SESSION_SECRET?: string }

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const result = await env.DB.prepare(`SELECT p.id, p.nomor_pengajuan, p.keperluan, p.status, p.catatan_operator, p.created_at, w.nik, w.nama, w.alamat, w.nomor_hp, j.nama_pelayanan
      FROM pengajuan p LEFT JOIN warga w ON w.id = p.warga_id LEFT JOIN jenis_pelayanan j ON j.id = p.jenis_pelayanan_id
      ORDER BY p.id DESC LIMIT 500`).all()
    return response({ success: true, pengajuan: result.results ?? [] })
  } catch { return response({ error: 'Daftar pengajuan gagal dimuat.' }, 500) }
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: 'Permintaan tidak valid.' }, 403)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const body = await request.json() as Record<string, unknown>
    const nik = String(body.nik ?? '').replace(/\D/g, '')
    const jenisId = Number(body.jenis_pelayanan_id)
    const keperluan = String(body.keperluan ?? '').trim()
    if (!/^\d{16}$/.test(nik)) return response({ error: 'NIK harus terdiri dari 16 angka.' }, 400)
    if (!Number.isInteger(jenisId) || jenisId < 1) return response({ error: 'Pilih jenis pelayanan.' }, 400)
    if (keperluan.length < 5 || keperluan.length > 1000) return response({ error: 'Keperluan harus 5–1.000 karakter.' }, 400)
    const warga = await env.DB.prepare('SELECT id FROM warga WHERE nik = ? LIMIT 1').bind(nik).first()
    if (!warga) return response({ error: 'NIK belum terdaftar. Silakan hubungi operator desa untuk verifikasi data warga.' }, 404)
    const layanan = await env.DB.prepare('SELECT id FROM jenis_pelayanan WHERE id = ? AND aktif = 1').bind(jenisId).first()
    if (!layanan) return response({ error: 'Jenis pelayanan tidak tersedia.' }, 400)
    const nomor = 'PL-' + new Date().toISOString().slice(0,10).replace(/-/g,'') + '-' + crypto.randomUUID().slice(0,8).toUpperCase()
    await env.DB.prepare("INSERT INTO pengajuan (warga_id, jenis_pelayanan_id, nomor_pengajuan, keperluan, status) VALUES (?, ?, ?, ?, 'menunggu')").bind(warga.id, jenisId, nomor, keperluan).run()
    return response({ success: true, nomor_pengajuan: nomor, message: 'Pengajuan berhasil dikirim.' }, 201)
  } catch { return response({ error: 'Pengajuan belum dapat disimpan. Silakan coba kembali.' }, 500) }
}
