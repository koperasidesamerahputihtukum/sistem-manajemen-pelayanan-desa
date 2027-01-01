import { Env, readSession, response } from "./_auth"

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.DB || !env.SESSION_SECRET) return response({ authenticated: false }, 503)
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session) return response({ authenticated: false }, 401)
  const operator = await env.DB.prepare("SELECT id, nama, email, peran, aktif FROM akun_operator WHERE id = ? LIMIT 1").bind(session.sub).first()
  if (!operator || Number(operator.aktif) !== 1) return response({ authenticated: false }, 401)
  return response({ authenticated: true, operator })
}
