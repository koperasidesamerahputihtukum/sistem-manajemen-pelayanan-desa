import { Env, response, setSessionCookie, validOrigin, verifyPassword } from "./_auth"

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: "Permintaan tidak diizinkan." }, 403)
  if (!env.DB || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return response({ error: "Layanan login belum dikonfigurasi." }, 503)
  try {
    const body = await request.json() as { email?: string; password?: string }
    const email = (body.email || "").trim().toLowerCase()
    const password = body.password || ""
    if (email.length > 190 || password.length > 200 || !email || !password) return response({ error: "Email atau kata sandi salah." }, 401)
    const operator = await env.DB.prepare("SELECT id, nama, email, password_hash, peran, aktif FROM akun_operator WHERE email = ? LIMIT 1").bind(email).first()
    if (!operator || Number(operator.aktif) !== 1 || !(await verifyPassword(password, String(operator.password_hash || "")))) {
      return response({ error: "Email atau kata sandi salah." }, 401)
    }
    const cookie = await setSessionCookie({ sub: Number(operator.id), email: String(operator.email), role: String(operator.peran), exp: Math.floor(Date.now()/1000) + 28800 }, env.SESSION_SECRET)
    return new Response(JSON.stringify({ ok: true, operator: { id: operator.id, nama: operator.nama, email: operator.email, peran: operator.peran } }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": cookie } })
  } catch {
    return response({ error: "Login belum dapat diproses." }, 500)
  }
}
