import { Env, hashPassword, response, setSessionCookie, validOrigin } from "./_auth"

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: "Permintaan tidak diizinkan." }, 403)
  if (!env.DB) return response({ error: "Database belum terhubung." }, 503)
  if (!env.BOOTSTRAP_SECRET || env.BOOTSTRAP_SECRET.length < 32 || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    return response({ error: "Rahasia keamanan belum dikonfigurasi di Cloudflare." }, 503)
  }
  if (request.headers.get("X-Bootstrap-Secret") !== env.BOOTSTRAP_SECRET) return response({ error: "Kode aktivasi tidak valid." }, 403)
  try {
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM akun_operator").first()
    if (Number(count?.total || 0) > 0) return response({ error: "Operator awal sudah dibuat. Pembuatan awal telah ditutup." }, 409)
    const body = await request.json() as { nama?: string; email?: string; password?: string }
    const nama = (body.nama || "").trim()
    const email = (body.email || "").trim().toLowerCase()
    const password = body.password || ""
    if (nama.length < 2 || nama.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190 || password.length < 12 || password.length > 200) {
      return response({ error: "Isi nama, email valid, dan kata sandi minimal 12 karakter." }, 400)
    }
    const passwordHash = await hashPassword(password)
    const result = await env.DB.prepare("INSERT INTO akun_operator (nama, email, password_hash, peran, aktif) VALUES (?, ?, ?, 'admin', 1)").bind(nama, email, passwordHash).run()
    const id = Number(result.meta?.last_row_id)
    if (!id) return response({ error: "Akun belum dapat dibuat." }, 500)
    const cookie = await setSessionCookie({ sub: id, email, role: "admin", exp: Math.floor(Date.now()/1000) + 28800 }, env.SESSION_SECRET)
    return new Response(JSON.stringify({ ok: true, operator: { id, nama, email, peran: "admin" } }), { status: 201, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": cookie } })
} catch (error) {
    console.error("Setup operator gagal:", error)
    const detail = error instanceof Error ? error.message : String(error)
    return response({ error: "Diagnostik sementara: " + detail.slice(0, 300) }, 500)
  }
}
