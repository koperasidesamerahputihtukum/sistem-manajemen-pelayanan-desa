interface D1Result {
  success: boolean
  results?: unknown[]
}

interface D1Database {
  prepare(query: string): { first<T = unknown>(): Promise<T | null> }
}

interface Env {
  DB?: D1Database
}

export const onRequestGet = async ({ env }: { env: Env }): Promise<Response> => {
  if (!env.DB) {
    return Response.json({
      status: 'needs_setup',
      app: 'sip-desa',
      database: 'not_configured',
      message: 'D1 binding DB belum dipasang pada Cloudflare Pages.',
    }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    const result = await env.DB.prepare('SELECT 1 AS connected').first<{ connected: number }>()
    return Response.json({
      status: result?.connected === 1 ? 'ok' : 'error',
      app: 'sip-desa',
      database: result?.connected === 1 ? 'connected' : 'unavailable',
    }, { status: result?.connected === 1 ? 200 : 503, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({
      status: 'error',
      app: 'sip-desa',
      database: 'query_failed',
      message: 'Koneksi database gagal diperiksa.',
    }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
