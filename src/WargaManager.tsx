import { useState } from 'react'

type Row = { nik: string; nama: string; alamat: string; nomor_hp: string; valid: boolean; message: string }

function parseLine(line: string): string[] {
  const result: string[] = []
  let value = '', quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted && c === '"' && line[i + 1] === '"') { value += '"'; i++ }
    else if (c === '"') quoted = !quoted
    else if (c === ',' && !quoted) { result.push(value); value = '' }
    else value += c
  }
  result.push(value)
  return result
}

export default function WargaManager() {
  const [rows, setRows] = useState<Row[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [fileName, setFileName] = useState('')
  const downloadTemplate = () => {
    const blob = new Blob(['nik,nama,alamat,nomor_hp\r\n'], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'template-data-warga.csv'; a.click()
    URL.revokeObjectURL(url)
  }
  const chooseFile = async (file?: File) => {
    setMessage(''); setRows([]); setFileName('')
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) { setMessage('Pilih file CSV. File Excel dapat disimpan melalui menu Save As → CSV UTF-8.'); return }
    if (file.size > 1_000_000) { setMessage('Ukuran file maksimal 1 MB.'); return }
    const text = (await file.text()).replace(/^\uFEFF/, '')
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '')
    if (lines.length < 2) { setMessage('File belum berisi baris data.'); return }
    if (lines.length > 1001) { setMessage('Maksimal 1.000 baris data.'); return }
    const headers = parseLine(lines[0]).map(v => v.trim().toLowerCase())
    if (headers.join('|') !== 'nik|nama|alamat|nomor_hp') { setMessage('Judul kolom harus tepat: nik,nama,alamat,nomor_hp.'); return }
    const seen = new Set<string>()
    const parsed = lines.slice(1).map(line => {
      const values = parseLine(line)
      const [nik='', nama='', alamat='', nomor_hp=''] = values.map(v => v.trim())
      let message = ''
      if (values.length !== 4) message = 'Jumlah kolom tidak sesuai'
      else if (!/^\d{16}$/.test(nik)) message = 'NIK harus 16 digit'
      else if (!nama) message = 'Nama wajib diisi'
      else if (seen.has(nik)) message = 'NIK duplikat dalam file'
      if (nik) seen.add(nik)
      return { nik, nama, alamat, nomor_hp, valid: !message, message }
    })
    setRows(parsed); setFileName(file.name)
  }
  const importData = async () => {
    setBusy(true); setMessage('')
    try {
      const fileInput = document.getElementById('warga-csv') as HTMLInputElement | null
      const file = fileInput?.files?.[0]
      if (!file) throw new Error('Pilih file CSV terlebih dahulu.')
      const res = await fetch('/api/warga/import', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'text/csv' }, body: await file.text() })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Impor gagal.')
      setMessage(`Selesai. ${data.inserted} data berhasil ditambahkan; ${data.skipped} baris dilewati.${data.issues?.length ? ' ' + data.issues.join(' ') : ''}`)
      setRows([]); setFileName('')
      if (fileInput) fileInput.value = ''
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Tidak dapat mengunggah file.') }
    finally { setBusy(false) }
  }
  return <section className="panel warga-manager">
    <div className="panel-head"><div><span className="eyebrow">PENGELOLAAN PENDUDUK</span><h2>Impor data warga</h2></div></div>
    <p className="warga-help">Unduh template, isi melalui Excel, lalu simpan sebagai CSV UTF-8 sebelum diunggah. NIK harus 16 digit.</p>
    <button className="btn btn-outline" type="button" onClick={downloadTemplate}>Unduh template CSV</button>
    <div className="warga-upload"><label htmlFor="warga-csv">Pilih file CSV</label><input id="warga-csv" type="file" accept=".csv,text/csv" onChange={e => chooseFile(e.target.files?.[0])}/></div>
    {fileName && <p className="warga-help">File: <b>{fileName}</b> · {rows.length} baris ditemukan · {rows.filter(r=>r.valid).length} lolos pemeriksaan awal</p>}
    {rows.length > 0 && <div className="table-wrap"><table><thead><tr><th>NIK</th><th>NAMA</th><th>ALAMAT</th><th>NO. HP</th><th>PEMERIKSAAN</th></tr></thead><tbody>{rows.slice(0,100).map((r,i)=><tr key={i}><td>{r.nik}</td><td>{r.nama}</td><td>{r.alamat}</td><td>{r.nomor_hp}</td><td>{r.valid ? 'Siap' : r.message}</td></tr>)}</tbody></table>{rows.length>100 && <p className="warga-help">Pratinjau menampilkan 100 baris pertama.</p>}</div>}
    {message && <p className="warga-message" role="status">{message}</p>}
    <button className="btn btn-dark" type="button" disabled={busy || rows.length===0 || !rows.some(r=>r.valid)} onClick={importData}>{busy ? 'Mengimpor...' : 'Simpan data yang valid'}</button>
    <p className="warga-help">Data lama tidak diubah atau dihapus. NIK yang sudah terdaftar akan dilewati.</p>
  </section>
}
