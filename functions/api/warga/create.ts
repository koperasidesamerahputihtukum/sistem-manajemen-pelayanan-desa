import { readSession, response, validOrigin } from '../operator/_auth'

interface Env {
  DB?: { prepare(query: string): any }
  SESSION_SECRET?: string
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: 'Asal permintaan tidak diizinkan.' }, 403)
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)

  let body: unknown
  try { body = await request.json() }
  catch { return response({ error: 'Format data tidak valid.' }, 400) }
  if (!body || typeof body !== 'object') return response({ error: 'Data warga tidak valid.' }, 400)
  const data = body as Record<string, unknown>
  const nik = typeof data.nik === 'string' ? data.nik.trim() : ''
  const nama = typeof data.nama === 'string' ? data.nama.trim() : ''
  const alamat = typeof data.alamat === 'string' ? data.alamat.trim() : ''
  const nomorHp = typeof data.nomor_hp === 'string' ? data.nomor_hp.trim() : ''

  if (!/^\\d{16}$/.test(nik)) return response({ error: 'NIK harus terdiri dari tepat 16 angka.' }, 400)
  if (!nama) return response({ error: 'Nama wajib diisi.' }, 400)
  if (nama.length > 150 || alamat.length > 500 || nomorHp.length > 30) return response({ error: 'Panjang salah satu kolom melebihi batas.' }, 400)

  try {
    const result = await env.DB.prepare('INSERT OR IGNORE INTO warga (nik, nama, alamat, nomor_hp) VALUES (?, ?, ?, ?)')
      .bind(nik, nama, alamat || null, nomorHp || null).run()
    const changes = (result as { meta?: { changes?: number } }).meta?.changes ?? 0
    if (changes !== 1) return response({ error: 'NIK sudah terdaftar. Periksa kembali data warga.' }, 409)
    return response({ success: true })
  } catch {
    return response({ error: 'Data warga tidak dapat disimpan. Periksa struktur database.' }, 500)
  }
}
