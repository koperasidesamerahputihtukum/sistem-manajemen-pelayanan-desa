import { readSession, response, validOrigin } from '../operator/_auth'

interface Env { DB?: any; SESSION_SECRET?: string }

export const onRequestPatch = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: 'Permintaan tidak valid.' }, 403)
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const body = await request.json() as Record<string, unknown>
    const id = Number(body.id)
    const status = String(body.status ?? '')
    const catatan = String(body.catatan_operator ?? '').trim()
    if (!Number.isInteger(id) || id < 1) return response({ error: 'ID pengajuan tidak valid.' }, 400)
    if (!['menunggu', 'diproses', 'selesai', 'ditolak'].includes(status)) return response({ error: 'Status tidak valid.' }, 400)
    if (catatan.length > 2000) return response({ error: 'Catatan maksimal 2.000 karakter.' }, 400)
    const result = await env.DB.prepare('UPDATE pengajuan SET status = ?, catatan_operator = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(status, catatan, id).run()
    if (!result.meta?.changes) return response({ error: 'Pengajuan tidak ditemukan.' }, 404)
    return response({ success: true, message: 'Status pengajuan diperbarui.' })
  } catch { return response({ error: 'Perubahan pengajuan gagal disimpan.' }, 500) }
}
