import { useEffect, useState } from 'react'\nimport type { FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Flower2, ShieldCheck } from 'lucide-react'

type Operator = { id: number; nama: string; email: string; peran: string }

export function OperatorGate({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true)
  const [operator, setOperator] = useState<Operator | null>(null)
  const navigate = useNavigate()
  useEffect(() => {
    let alive = true
    fetch('/api/operator/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(async r => r.ok ? r.json() : null)
      .then(data => {
        if (!alive) return
        if (data?.authenticated && data.operator) setOperator(data.operator)
        else navigate('/operator/masuk', { replace: true })
      })
      .catch(() => navigate('/operator/masuk', { replace: true }))
      .finally(() => { if (alive) setChecking(false) })
    return () => { alive = false }
  }, [navigate])
  const logout = async () => {
    await fetch('/api/operator/logout', { method: 'POST', credentials: 'same-origin' })
    navigate('/operator/masuk', { replace: true })
  }
  if (checking || !operator) return <div className="operator-auth-loading">Memeriksa sesi operator...</div>
  return <><div className="operator-auth-bar"><span><ShieldCheck size={15}/> Masuk sebagai <b>{operator.nama}</b></span><button onClick={logout}>Keluar</button></div>{children}</>
}

export function OperatorLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setBusy(true)
    try {
      const res = await fetch('/api/operator/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login gagal.')
      navigate('/operator', { replace: true })
    } catch (err) { setError(err instanceof Error ? err.message : 'Tidak dapat menghubungi server.') }
    finally { setBusy(false) }
  }
  return <main className="operator-auth-page"><form className="operator-auth-card" onSubmit={submit}>
    <Link to="/" className="brand"><span className="brand-mark"><Flower2 size={23}/></span><span><b>SIP DESA</b><small>AREA OPERATOR</small></span></Link>
    <span className="eyebrow">AKSES TERBATAS</span><h1>Login operator</h1><p>Masuk menggunakan akun operator desa yang sudah didaftarkan.</p>
    <label>Email operator<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@desa.id"/></label>
    <label>Kata sandi<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Kata sandi" /></label>
    {error && <div className="operator-auth-error">{error}</div>}
    <button className="btn btn-dark login-submit" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk ke dashboard'} <ArrowRight size={16}/></button>
    <span className="preview-warning">Gunakan hanya akun operator resmi. Jangan bagikan kata sandi kepada siapa pun.</span>
    <Link to="/" className="back-link">← Kembali ke website</Link>
  </form></main>
}

export function OperatorSetup() {
  const [nama,setNama]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [secret,setSecret]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const navigate=useNavigate()
  const submit=async(e:FormEvent)=>{
    e.preventDefault();setError('');setBusy(true)
    try {
      const res=await fetch('/api/operator/setup',{method:'POST',headers:{'Content-Type':'application/json','X-Bootstrap-Secret':secret},credentials:'same-origin',body:JSON.stringify({nama,email,password})})
      const data=await res.json()
      if(!res.ok)throw new Error(data.error||'Pendaftaran awal gagal.')
      navigate('/operator',{replace:true})
    } catch(err){setError(err instanceof Error?err.message:'Tidak dapat menghubungi server.')}
    finally{setBusy(false)}
  }
  return <main className="operator-auth-page"><form className="operator-auth-card" onSubmit={submit}>
    <Link to="/" className="brand"><span className="brand-mark"><Flower2 size={23}/></span><span><b>SIP DESA</b><small>AKTIVASI ADMIN PERTAMA</small></span></Link>
    <span className="eyebrow">PENGATURAN AWAL</span><h1>Buat akun admin</h1><p>Halaman ini hanya dapat digunakan sekali, sebelum akun operator pertama dibuat.</p>
    <label>Nama lengkap<input required minLength={2} maxLength={100} value={nama} onChange={e=>setNama(e.target.value)}/></label>
    <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Kata sandi (minimal 12 karakter)<input type="password" required minLength={12} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <label>Kode aktivasi awal<input type="password" required value={secret} onChange={e=>setSecret(e.target.value)} autoComplete="off"/></label>
    {error && <div className="operator-auth-error">{error}</div>}
    <button className="btn btn-dark login-submit" disabled={busy}>{busy?'Membuat akun...':'Buat akun admin'} <ArrowRight size={16}/></button>
    <span className="preview-warning">Kode aktivasi harus sama dengan rahasia BOOTSTRAP_SECRET yang dipasang di Cloudflare. Jangan kirim kode atau kata sandi ke siapa pun.</span>
    <Link to="/operator/masuk" className="back-link">Sudah punya akun? Login</Link>
  </form></main>
}
