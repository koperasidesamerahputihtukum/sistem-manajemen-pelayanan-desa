import { useEffect, useState, type FormEvent } from 'react'

type Layanan = { id:number; nama_pelayanan:string; deskripsi:string|null; persyaratan:string|null; aktif:number }
const escapeHtml = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;')

type Pengajuan = { id:number; nomor_pengajuan:string; keperluan:string; status:string; catatan_operator:string|null; created_at:string; nik:string|null; nama:string|null; alamat:string|null; nomor_hp:string|null; nama_pelayanan:string|null }

export function PublicServices() {
  const [items,setItems]=useState<Layanan[]>([])
  const [loading,setLoading]=useState(true)
  const [selected,setSelected]=useState('')
  const [nik,setNik]=useState('')
  const [keperluan,setKeperluan]=useState('')
  const [message,setMessage]=useState('')
  const [number,setNumber]=useState('')
  const [busy,setBusy]=useState(false)
  const load=async()=>{try{const r=await fetch('/api/pelayanan');const d=await r.json();if(!r.ok)throw new Error(d.error);setItems(d.layanan||[])}catch(e){setMessage(e instanceof Error?e.message:'Layanan gagal dimuat.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  const submit=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setMessage('');setNumber('');try{const r=await fetch('/api/pengajuan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nik,jenis_pelayanan_id:Number(selected),keperluan})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Pengajuan gagal.');setNumber(d.nomor_pengajuan);setNik('');setKeperluan('')}catch(e){setMessage(e instanceof Error?e.message:'Pengajuan gagal dikirim.')}finally{setBusy(false)}}
  return <div className="service-public">
    {loading?<p className="warga-help">Memuat jenis pelayanan...</p>:items.length===0?<p className="warga-help">Belum ada jenis pelayanan aktif. Silakan hubungi kantor desa.</p>:<div className="service-catalog">{items.map((x,i)=><article className="catalog-card" key={x.id}><span className="catalog-icon">0{i+1}</span><span className="eyebrow">LAYANAN ADMINISTRASI</span><h3>{x.nama_pelayanan}</h3><p>{x.deskripsi||'Pelayanan administrasi desa.'}</p><div className="requirement"><b>Persyaratan</b><p>{x.persyaratan||'Silakan konfirmasi persyaratan kepada petugas desa.'}</p></div><button className="read-link service-choose" onClick={()=>setSelected(String(x.id))}>Pilih layanan →</button></article>)}</div>}
    <section className="panel service-apply"><span className="eyebrow">PENGAJUAN ONLINE</span><h2>Ajukan pelayanan surat</h2><p className="warga-help">Gunakan NIK yang sudah tercatat pada data warga desa.</p>
      <form className="service-form" onSubmit={submit}><label>Jenis pelayanan<select required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Pilih jenis pelayanan</option>{items.map(x=><option value={x.id} key={x.id}>{x.nama_pelayanan}</option>)}</select></label><label>NIK warga (16 digit)<input required inputMode="numeric" maxLength={16} pattern="[0-9]{16}" value={nik} onChange={e=>setNik(e.target.value.replace(/\D/g,'').slice(0,16))} placeholder="Masukkan NIK terdaftar"/></label><label>Keperluan surat<textarea required minLength={5} maxLength={1000} rows={4} value={keperluan} onChange={e=>setKeperluan(e.target.value)} placeholder="Jelaskan keperluan pengajuan surat"/></label><button className="btn btn-dark" disabled={busy||items.length===0}>{busy?'Mengirim...':'Kirim pengajuan'}</button></form>
      {message&&<p className="warga-message" role="status">{message}</p>}{number&&<div className="service-success"><b>Pengajuan berhasil dikirim.</b><span>Nomor pengajuan: {number}</span><small>Simpan nomor ini untuk disampaikan saat menanyakan perkembangan permohonan.</small></div>}
    </section>
  </div>
}

export default function ServiceManager() {
  const [items,setItems]=useState<Layanan[]>([])
  const [requests,setRequests]=useState<Pengajuan[]>([])
  const [nama,setNama]=useState('')
  const [deskripsi,setDeskripsi]=useState('')
  const [persyaratan,setPersyaratan]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const [drafts,setDrafts]=useState<Record<number,{status:string;catatan:string}>>({})
  const load=async()=>{try{const [a,b]=await Promise.all([fetch('/api/pelayanan',{credentials:'same-origin'}),fetch('/api/pengajuan',{credentials:'same-origin'})]);const x=await a.json(),y=await b.json();if(!a.ok)throw new Error(x.error||'Jenis pelayanan gagal dimuat.');if(!b.ok)throw new Error(y.error||'Pengajuan gagal dimuat.');setItems(x.layanan||[]);setRequests(y.pengajuan||[]);setDrafts(Object.fromEntries((y.pengajuan||[]).map((p:Pengajuan)=>[p.id,{status:p.status,catatan:p.catatan_operator||''}])))}catch(e){setMessage(e instanceof Error?e.message:'Data gagal dimuat.')}}
  useEffect(()=>{void load()},[])
  const add=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setMessage('');try{const r=await fetch('/api/pelayanan',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({nama_pelayanan:nama,deskripsi,persyaratan})});const d=await r.json();if(!r.ok)throw new Error(d.error);setNama('');setDeskripsi('');setPersyaratan('');setMessage('Jenis pelayanan berhasil ditambahkan.');await load()}catch(e){setMessage(e instanceof Error?e.message:'Gagal menyimpan.')}finally{setBusy(false)}}
  const save=async(p:Pengajuan)=>{const v=drafts[p.id]||{status:p.status,catatan:p.catatan_operator||''};setBusy(true);setMessage('');try{const r=await fetch('/api/pengajuan/update',{method:'PATCH',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,status:v.status,catatan_operator:v.catatan})});const d=await r.json();if(!r.ok)throw new Error(d.error);setMessage('Perubahan pengajuan berhasil disimpan.');await load()}catch(e){setMessage(e instanceof Error?e.message:'Gagal memperbarui pengajuan.')}finally{setBusy(false)}}
  const print=(p:Pengajuan)=>{
    const w=window.open('','_blank','width=800,height=900')
    if(!w){setMessage('Izinkan pop-up untuk mencetak surat.');return}
    const safe=(value:string|null|undefined)=>escapeHtml(value||'-')
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${safe(p.nomor_pengajuan)}</title><style>body{font:14px Arial;margin:50px;color:#111}h2{text-align:center}hr{margin:25px 0}p{line-height:1.7}.sign{margin:70px 0 0 auto;width:220px;text-align:center}</style></head><body><h2>PEMERINTAH DESA</h2><h2>LEMBAR PENGAJUAN PELAYANAN</h2><hr/><p><b>Nomor Pengajuan:</b> ${safe(p.nomor_pengajuan)}</p><p><b>Nama Pemohon:</b> ${safe(p.nama)}</p><p><b>NIK:</b> ${safe(p.nik)}</p><p><b>Jenis Pelayanan:</b> ${safe(p.nama_pelayanan)}</p><p><b>Keperluan:</b> ${safe(p.keperluan)}</p><p><b>Status:</b> ${safe(p.status)}</p><p><b>Catatan:</b> ${safe(p.catatan_operator)}</p><div class="sign">Petugas Pelayanan<br/><br/><br/>(________________)</div></body></html>`)
    w.document.close()
    w.setTimeout(()=>w.print(),300)
  }
  return <section className="panel service-manager"><div className="panel-head"><div><span className="eyebrow">PENGELOLAAN ADMINISTRASI</span><h2>Pelayanan surat</h2></div><button className="btn btn-outline" onClick={load}>Muat ulang</button></div>
    <form className="service-admin-form" onSubmit={add}><h3>Tambah jenis pelayanan</h3><label>Nama pelayanan<input required minLength={3} maxLength={150} value={nama} onChange={e=>setNama(e.target.value)} placeholder="Contoh: Surat Keterangan Domisili"/></label><label>Deskripsi<input maxLength={1000} value={deskripsi} onChange={e=>setDeskripsi(e.target.value)} placeholder="Penjelasan singkat layanan"/></label><label>Persyaratan<textarea rows={3} maxLength={3000} value={persyaratan} onChange={e=>setPersyaratan(e.target.value)} placeholder="Tuliskan persyaratan, satu per baris"/></label><button className="btn btn-dark" disabled={busy}>{busy?'Menyimpan...':'Tambah pelayanan'}</button></form>
    <div className="service-admin-list"><h3>Jenis pelayanan aktif ({items.length})</h3>{items.length===0?<p className="warga-help">Belum ada layanan aktif.</p>:items.map(x=><div className="service-admin-row" key={x.id}><div><b>{x.nama_pelayanan}</b><p>{x.deskripsi||'Tanpa deskripsi'}</p><small>Persyaratan: {x.persyaratan||'-'}</small></div><span className="status done">Aktif</span></div>)}</div>
    <div className="service-admin-list"><h3>Daftar pengajuan ({requests.length})</h3>{requests.length===0?<p className="warga-help">Belum ada pengajuan masuk.</p>:requests.map(p=>{const v=drafts[p.id]||{status:p.status,catatan:p.catatan_operator||''};return <article className="request-card" key={p.id}><div className="request-top"><div><b>{p.nomor_pengajuan}</b><span>{p.nama||'Warga'} · {p.nama_pelayanan||'Layanan'}</span><small>{p.created_at}</small></div><button className="btn btn-outline" type="button" onClick={()=>print(p)}>Cetak</button></div><p><b>NIK:</b> {p.nik||'-'} · <b>Keperluan:</b> {p.keperluan}</p><div className="request-controls"><label>Status<select value={v.status} onChange={e=>setDrafts({...drafts,[p.id]:{...v,status:e.target.value}})}><option value="menunggu">Menunggu</option><option value="diproses">Diproses</option><option value="selesai">Selesai</option><option value="ditolak">Ditolak</option></select></label><label>Catatan operator<textarea rows={2} value={v.catatan} onChange={e=>setDrafts({...drafts,[p.id]:{...v,catatan:e.target.value}})} placeholder="Catatan atau alasan penolakan"/></label><button className="btn btn-dark" type="button" disabled={busy} onClick={()=>save(p)}>Simpan perubahan</button></div></article>})}</div>
    {message&&<p className="warga-message" role="status">{message}</p>}
  </section>
}
