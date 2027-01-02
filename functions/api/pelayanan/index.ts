import { readSession, response, validOrigin } from '../operator/_auth'

interface Env { DB?: any; SESSION_SECRET?: string }

export const onRequestGet = async ({ env }: { env: Env }) => {
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const result = await env.DB.prepare('SELECT id, nama_pelayanan, deskripsi, persyaratan, aktif FROM jenis_pelayanan WHERE aktif = 1 ORDER BY nama_pelayanan').all()
    return response({ success: true, layanan: result.results ?? [] })
  } catch { return response({ error: 'Daftar pelayanan gagal dimuat.' }, 500) }
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: 'Permintaan tidak valid.' }, 403)
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const body = await request.json() as Record<string, unknown>
    const nama = String(body.nama_pelayanan ?? '').trim()
    const deskripsi = String(body.deskripsi ?? '').trim()
    const persyaratan = String(body.persyaratan ?? '').trim()
    if (nama.length < 3 || nama.length > 150) return response({ error: 'Nama pelayanan harus 3–150 karakter.' }, 400)
    if (deskripsi.length > 1000 || persyaratan.length > 3000) return response({ error: 'Deskripsi atau persyaratan terlalu panjang.' }, 400)
    await env.DB.prepare('INSERT INTO jenis_pelayanan (nama_pelayanan, deskripsi, persyaratan, aktif) VALUES (?, ?, ?, 1)').bind(nama, deskripsi, persyaratan).run()
    return response({ success: true, message: 'Jenis pelayanan berhasil ditambahkan.' }, 201)
  } catch { return response({ error: 'Jenis pelayanan gagal disimpan.' }, 500) }
}
