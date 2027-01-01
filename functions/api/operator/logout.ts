import { clearSessionCookie, response, validOrigin } from "./_auth"

export const onRequestPost = async ({ request }: { request: Request }) => {
  if (!validOrigin(request)) return response({ error: "Permintaan tidak diizinkan." }, 403)
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": clearSessionCookie } })
}
