export interface D1Database {
  prepare(query: string): any
  batch?(statements: any[]): Promise<any[]>
}
export interface Env {
  DB?: D1Database
  SESSION_SECRET?: string
  BOOTSTRAP_SECRET?: string
}
export interface OperatorSession { sub: number; email: string; role: string; exp: number }

const ITERATIONS = 310000
const COOKIE_NAME = "sip_operator_session"
const encoder = new TextEncoder()
const toBase64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
const fromBase64Url = (value: string) => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4)), c => c.charCodeAt(0))
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } })
export const response = json

export function validOrigin(request: Request) {
  const origin = request.headers.get("Origin")
  return !origin || origin === new URL(request.url).origin
}
export function getCookie(request: Request) {
  const cookies = request.headers.get("Cookie") || ""
  return cookies.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="))?.slice(COOKIE_NAME.length + 1) || ""
}
async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
}
export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"])
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, key, 256)
  return `pbkdf2$${ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(new Uint8Array(bits))}`
}
export async function verifyPassword(password: string, stored: string) {
  const [scheme, rounds, saltText, hashText] = stored.split("$")
  if (scheme !== "pbkdf2" || Number(rounds) !== ITERATIONS || !saltText || !hashText) return false
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"])
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: fromBase64Url(saltText), iterations: ITERATIONS, hash: "SHA-256" }, key, 256)
  const actual = new Uint8Array(bits), expected = fromBase64Url(hashText)
  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
  return diff === 0
}
export async function createSession(session: OperatorSession, secret: string) {
  const payload = toBase64Url(encoder.encode(JSON.stringify(session)))
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(payload))
  return payload + "." + toBase64Url(new Uint8Array(signature))
}
export async function readSession(request: Request, secret?: string): Promise<OperatorSession | null> {
  if (!secret || secret.length < 32) return null
  const token = getCookie(request)
  const [payload, signature, extra] = token.split(".")
  if (!payload || !signature || extra) return null
  try {
    const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromBase64Url(signature), encoder.encode(payload))
    if (!valid) return null
    const session = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as OperatorSession
    if (!Number.isInteger(session.sub) || !session.email || !session.role || session.exp <= Math.floor(Date.now() / 1000)) return null
    return session
  } catch { return null }
}
export async function setSessionCookie(session: OperatorSession, secret: string) {
  const token = await createSession(session, secret)
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`
}
export const clearSessionCookie = `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
