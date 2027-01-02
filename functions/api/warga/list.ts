import { readSession, response } from '../operator/_auth'

interface Env {
  DB?: { prepare(query: string): { all(): Promise<{ results?: Array<{ id: number; nik: string; nama: string; alamat: string | null; nomor_hp: string | null; created_at: string }> }> } }
  SESSION_SECRET?: string
}

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  try {
    const result = await env.DB.prepare('SELECT id, nik, nama, alamat, nomor_hp, created_at FROM warga ORDER BY id DESC LIMIT 1000').all()
    return response({ success: true, warga: result.results ?? [] })
  } catch {
    return response({ error: 'Daftar warga tidak dapat dimuat.' }, 500)
  }
}
