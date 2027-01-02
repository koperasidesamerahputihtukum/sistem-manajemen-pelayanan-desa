import { readSession, response, validOrigin } from '../operator/_auth'

interface Env {
  DB: {
    prepare(query: string): {
      bind(...values: unknown[]): { run(): Promise<unknown> }
    }
  }
  SESSION_SECRET?: string
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { field += '"'; i++ }
      else if (char === '"') quoted = false
      else field += char
    } else if (char === '"' && field.length === 0) quoted = true
    else if (char === ',') { row.push(field); field = '' }
    else if (char === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (char !== '\r') field += char
  }
  if (quoted) throw new Error('Format CSV memiliki tanda kutip yang tidak berpasangan.')
  if (field.length || row.length) { row.push(field); rows.push(row) }
  return rows.filter(r => r.some(v => v.trim() !== ''))
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!validOrigin(request)) return response({ error: 'Asal permintaan tidak diizinkan.' }, 403)
  const session = await readSession(request, env.SESSION_SECRET)
  if (!session || !['admin', 'operator'].includes(session.role)) return response({ error: 'Silakan login sebagai operator.' }, 401)
  if (!env.DB) return response({ error: 'Database belum terhubung.' }, 503)
  const length = Number(request.headers.get('Content-Length') || 0)
  if (length > 1_000_000) return response({ error: 'Ukuran file maksimal 1 MB.' }, 413)
  const csv = await request.text()
  if (new TextEncoder().encode(csv).length > 1_000_000) return response({ error: 'Ukuran file maksimal 1 MB.' }, 413)
  let rows: string[][]
  try { rows = parseCsv(csv.replace(/^\uFEFF/, '')) }
  catch (error) { return response({ error: error instanceof Error ? error.message : 'CSV tidak valid.' }, 400) }
  if (rows.length < 2) return response({ error: 'File belum berisi data warga.' }, 400)
  if (rows.length > 1001) return response({ error: 'Maksimal 1.000 baris data dalam satu kali unggah.' }, 400)
  const headers = rows[0].map(v => v.trim().toLowerCase())
  const expected = ['nik', 'nama', 'alamat', 'nomor_hp']
  if (headers.length !== expected.length || expected.some((h, i) => headers[i] !== h)) {
    return response({ error: 'Judul kolom harus tepat: nik,nama,alamat,nomor_hp.' }, 400)
  }
  const seen = new Set<string>()
  let inserted = 0
  let skipped = 0
  const issues: string[] = []
  for (let i = 1; i < rows.length; i++) {
    const values = rows[i]
    if (values.length !== 4) { skipped++; if (issues.length < 8) issues.push(`Baris ${i + 1}: jumlah kolom tidak sesuai.`); continue }
    const [nik, nama, alamat, nomorHp] = values.map(v => v.trim())
    if (!/^\d{16}$/.test(nik) || !nama || nama.length > 150 || alamat.length > 500 || nomorHp.length > 30) {
      skipped++; if (issues.length < 8) issues.push(`Baris ${i + 1}: NIK harus 16 digit dan nama wajib diisi.`); continue
    }
    if (seen.has(nik)) { skipped++; if (issues.length < 8) issues.push(`Baris ${i + 1}: NIK duplikat di dalam file.`); continue }
    seen.add(nik)
    try {
      const result = await env.DB.prepare('INSERT OR IGNORE INTO warga (nik, nama, alamat, nomor_hp) VALUES (?, ?, ?, ?)')
        .bind(nik, nama, alamat || null, nomorHp || null).run() as { meta?: { changes?: number } }
      if (result.meta?.changes === 1) inserted++
      else { skipped++; if (issues.length < 8) issues.push(`Baris ${i + 1}: NIK sudah terdaftar.`) }
    } catch {
      skipped++; if (issues.length < 8) issues.push(`Baris ${i + 1}: gagal disimpan.`)
    }
  }
  return response({ success: true, inserted, skipped, issues })
}
