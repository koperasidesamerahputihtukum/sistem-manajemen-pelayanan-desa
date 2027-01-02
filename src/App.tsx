import { useState } from 'react'
import { OperatorGate, OperatorLogin, OperatorSetup } from './OperatorAuth'
import WargaManager from './WargaManager'
import ServiceManager, { PublicServices } from './ServiceManager'
import DemoPortal from './DemoPortal'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Bell, CalendarDays, CheckCircle2, ChevronRight,
  Clock3, FileCheck2, FileText, Flower2, Globe2, HandHeart, House,
  LayoutDashboard, Menu, MessageCircle, Newspaper, ShieldCheck,
  Sprout, Users, X
} from 'lucide-react'

const news = [
  { category: 'KEGIATAN DESA', date: '12 Januari 2027', title: 'Gotong royong bersama untuk lingkungan desa yang lebih bersih', image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80' },
  { category: 'PEMBERDAYAAN', date: '10 Januari 2027', title: 'Dorong UMKM lokal naik kelas melalui pendampingan usaha', image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=900&q=80' },
  { category: 'INFORMASI', date: '8 Januari 2027', title: 'Jadwal pelayanan administrasi desa bulan Januari', image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80' },
]

const services = [
  { icon: FileText, title: 'Surat Keterangan Domisili', desc: 'Pengantar administrasi domisili penduduk.' },
  { icon: House, title: 'Surat Keterangan Usaha', desc: 'Keterangan kepemilikan atau kegiatan usaha.' },
  { icon: HandHeart, title: 'Surat Keterangan Tidak Mampu', desc: 'Pengantar sesuai persyaratan yang berlaku.' },
  { icon: Users, title: 'Surat Pengantar SKCK', desc: 'Pengantar untuk keperluan pengurusan SKCK.' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const links = [['Beranda','/'],['Profil Desa','/profil'],['Berita','/berita'],['Pengumuman','/pengumuman'],['Pelayanan','/pelayanan'],['Demo Warga','/demo/warga']]
  return <header className="site-header"><div className="container nav-wrap">
    <Link to="/" className="brand"><span className="brand-mark"><Flower2 size={23}/></span><span><b>DESA MAJU</b><small>INFORMASI & PELAYANAN</small></span></Link>
    <nav className={open ? 'nav-links open' : 'nav-links'}>{links.map(([label,to])=><NavLink key={to} to={to} onClick={()=>setOpen(false)}>{label}</NavLink>)}</nav>
    <div className="nav-actions"><Link className="btn btn-dark btn-small" to="/masuk">Masuk Warga <ArrowRight size={15}/></Link><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Buka navigasi">{open?<X/>:<Menu/>}</button></div>
  </div></header>
}

function Footer() {
  return <footer className="footer"><div className="container footer-grid"><div><Link to="/" className="brand brand-light"><span className="brand-mark"><Flower2 size={23}/></span><span><b>DESA MAJU</b><small>INFORMASI & PELAYANAN</small></span></Link><p>Membangun pelayanan yang dekat, terbuka, dan mudah dijangkau oleh seluruh warga.</p></div><div><b>Jelajahi</b><Link to="/profil">Profil desa</Link><Link to="/berita">Berita desa</Link><Link to="/pelayanan">Pelayanan</Link></div><div><b>Hubungi kami</b><span>Jl. Balai Desa No. 01</span><span>Senin–Jumat, 08.00–15.00 WIB</span><span>kontak@desamaju.id</span></div></div><div className="container footer-bottom">© 2027 Pemerintah Desa Maju. Preview aplikasi — data masih berupa contoh.</div></footer>
}

function Home() {
  return <>
    <section className="hero"><div className="hero-pattern"></div><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow light"><span className="pulse"></span> PORTAL RESMI PEMERINTAH DESA</span><h1>Desa maju,<br/><em>pelayanan</em> lebih dekat.</h1><p>Satu ruang digital untuk mengenal desa, mengikuti kabar terbaru, dan mengakses layanan administrasi dengan lebih mudah.</p><div className="hero-buttons"><Link to="/pelayanan" className="btn btn-lime">Jelajahi layanan <ArrowUpRight size={17}/></Link><Link to="/profil" className="text-link light-link">Kenali desa kami <ArrowRight size={16}/></Link></div><div className="hero-note"><span className="avatar-stack"><i>W</i><i>D</i><i>M</i></span><span>Ruang informasi dan layanan<br/><b>untuk seluruh warga</b></span></div></div><div className="hero-visual"><div className="hero-photo"><div className="photo-label"><span className="photo-dot"></span> DESA YANG TERUS BERTUMBUH</div></div><div className="floating-card"><span className="float-icon"><ShieldCheck size={20}/></span><div><b>Pelayanan lebih praktis</b><small>Informasi dalam satu tempat</small></div><ArrowUpRight size={17}/></div><div className="hero-stamp"><Sprout size={27}/><span>BERSAMA<br/>MEMBANGUN</span></div></div></div><div className="hero-bottom container"><span>TERBUKA · MELAYANI · BERTUMBUH</span><span>01 — INFORMASI DESA</span></div></section>
    <section className="quick-section"><div className="container quick-grid"><div className="quick-intro"><span className="eyebrow">AKSES CEPAT</span><h2>Ada yang bisa<br/>kami bantu?</h2><p>Temukan layanan dan informasi yang Anda perlukan.</p></div>{[{icon:FileCheck2,title:'Layanan surat',desc:'Ajukan kebutuhan administrasi',to:'/pelayanan'},{icon:Newspaper,title:'Berita desa',desc:'Ikuti kabar dan kegiatan terbaru',to:'/berita'},{icon:MessageCircle,title:'Aspirasi warga',desc:'Sampaikan saran dan pengaduan',to:'/aspirasi'}].map((item,i)=><Link to={item.to} className="quick-card" key={item.title}><span className="quick-icon"><item.icon size={22}/></span><span className="quick-num">0{i+1}</span><h3>{item.title}</h3><p>{item.desc}</p><span className="circle-arrow"><ArrowUpRight size={17}/></span></Link>)}</div></section>
    <section className="section news-section"><div className="container"><div className="section-head"><div><span className="eyebrow">CERITA DARI DESA</span><h2>Kabar & kegiatan<br/><em>terbaru.</em></h2></div><Link to="/berita" className="btn btn-outline">Semua berita <ArrowRight size={16}/></Link></div><div className="news-grid">{news.map((n)=><article className="news-card" key={n.title}><div className="news-image"><img src={n.image} alt="Ilustrasi kegiatan desa"/><span>{n.category}</span></div><div className="news-meta"><CalendarDays size={14}/>{n.date}</div><h3>{n.title}</h3><Link to="/berita" className="read-link">Baca selengkapnya <ArrowUpRight size={15}/></Link></article>)}</div></div></section>
    <section className="service-band"><div className="container service-band-grid"><div><span className="eyebrow light">PELAYANAN WARGA</span><h2>Urus keperluan desa<br/>jadi lebih <em>ringkas.</em></h2><p>Kenali persyaratan layanan sebelum datang atau mengajukan permohonan kepada petugas desa.</p><Link to="/pelayanan" className="btn btn-lime">Lihat semua layanan <ArrowRight size={16}/></Link></div><div className="service-list">{services.slice(0,3).map((s,i)=><Link to="/pelayanan" className="service-row" key={s.title}><span className="service-number">0{i+1}</span><span className="service-row-icon"><s.icon size={20}/></span><span className="service-row-copy"><b>{s.title}</b><small>{s.desc}</small></span><ChevronRight size={18}/></Link>)}</div></div></section>
    <section className="section announcement-section"><div className="container announcement"><div className="announcement-icon"><Bell size={24}/></div><div><span className="eyebrow">PENGUMUMAN</span><h3>Perbarui informasi dan jadwal pelayanan desa.</h3><p>Periksa pengumuman resmi agar tidak melewatkan informasi penting.</p></div><Link to="/pengumuman" className="btn btn-dark">Lihat pengumuman <ArrowRight size={16}/></Link></div></section>
  </>
}

function PageIntro({tag,title,desc}:{tag:string,title:string,desc:string}) { return <div className="page-intro"><div className="container"><span className="eyebrow">{tag}</span><h1>{title}</h1><p>{desc}</p></div></div> }
function InfoPage({type}:{type:'profil'|'berita'|'pengumuman'|'pelayanan'|'aspirasi'}) {
  const config = {
    profil:['TENTANG DESA','Mengenal Desa Maju','Ruang informasi mengenai sejarah, wilayah, pemerintahan, dan potensi desa.'],
    berita:['KABAR DESA','Cerita dan kabar terbaru','Dokumentasi kegiatan, perkembangan, dan informasi dari lingkungan desa.'],
    pengumuman:['INFORMASI RESMI','Pengumuman desa','Informasi jadwal, agenda, dan pemberitahuan resmi pemerintah desa.'],
    pelayanan:['LAYANAN MASYARAKAT','Pelayanan administrasi','Pilih layanan yang dibutuhkan dan periksa persyaratannya sebelum mengajukan.'],
    aspirasi:['SUARA WARGA','Aspirasi dan pengaduan','Sampaikan masukan untuk membantu meningkatkan kualitas lingkungan dan pelayanan desa.'],
  }[type]
  return <><PageIntro tag={config[0]} title={config[1]} desc={config[2]}/><section className="section inner-section"><div className="container">
    {type==='pelayanan' ? <PublicServices/> :
    type==='berita' ? <div className="news-grid">{news.map(n=><article className="news-card" key={n.title}><div className="news-image"><img src={n.image} alt="Ilustrasi berita desa"/><span>{n.category}</span></div><div className="news-meta"><CalendarDays size={14}/>{n.date}</div><h3>{n.title}</h3><p className="muted">Informasi dan dokumentasi kegiatan desa.</p></article>)}</div> :
    type==='profil' ? <div className="profile-layout"><div className="profile-image"></div><div><span className="eyebrow">SAMBUTAN & PROFIL</span><h2>Desa tumbuh dari kebersamaan.</h2><p className="body-copy">Desa Maju adalah contoh profil desa untuk preview aplikasi. Bagian ini nantinya dapat dikelola operator melalui CMS, mulai dari sejarah, visi dan misi, kondisi geografis, hingga struktur pemerintahan.</p><div className="profile-facts"><div><b>4</b><small>Dusun (contoh)</small></div><div><b>12</b><small>RW (contoh)</small></div><div><b>36</b><small>RT (contoh)</small></div></div></div></div> :
    type==='pengumuman' ? <div className="notice-list">{['Jadwal pelayanan administrasi desa','Informasi kegiatan kerja bakti lingkungan','Pemutakhiran data profil warga'].map((t,i)=><div className="notice-item" key={t}><span className="notice-date"><b>{12-i*2}</b><small>JAN 2027</small></span><div><span className="eyebrow">PENGUMUMAN</span><h3>{t}</h3><p className="muted">Informasi contoh untuk kebutuhan tampilan preview.</p></div><ArrowUpRight/></div>)}</div> :
    <div className="form-preview"><div className="form-icon"><MessageCircle size={25}/></div><h2>Sampaikan aspirasi Anda</h2><p>Formulir pengaduan online akan diaktifkan setelah backend, autentikasi, dan perlindungan data selesai dibangun.</p><Link to="/masuk" className="btn btn-dark">Masuk warga <ArrowRight size={16}/></Link><span className="preview-warning">Preview — belum mengirim atau menyimpan laporan.</span></div>}
  </div></section></>
}

function Login() {
  const [email,setEmail]=useState('')
  return <div className="login-page"><div className="login-card"><Link to="/" className="brand"><span className="brand-mark"><Flower2 size={23}/></span><span><b>DESA MAJU</b><small>PORTAL WARGA</small></span></Link><span className="eyebrow">AREA WARGA</span><h1>Selamat datang<br/>kembali.</h1><p>Masuk untuk memantau dan mengakses layanan administrasi desa.</p><label>Alamat email atau NIK<input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Masukkan email atau NIK" /></label><label>Kata sandi<input type="password" placeholder="Masukkan kata sandi" /></label><Link className="btn btn-dark login-submit" to="/demo/warga">Masuk ke demo warga <ArrowRight size={16}/></Link><Link className="back-link" to="/demo/admin">Buka dashboard admin demo →</Link><span className="preview-warning">Mode preview: autentikasi belum aktif. Jangan gunakan NIK atau kata sandi asli.</span><Link to="/" className="back-link">← Kembali ke website</Link></div></div>
}

function Operator() {
 const [active,setActive]=useState('Ringkasan')
 const [menu,setMenu]=useState(false)
 const items: [string, typeof LayoutDashboard][]=[['Ringkasan',LayoutDashboard],['Konten website',Newspaper],['Pelayanan surat',FileCheck2],['Data warga',Users],['Pengaduan',MessageCircle],['Pengaturan',ShieldCheck]]
 return <div className="operator-shell"><aside className={menu?'operator-sidebar show':'operator-sidebar'}><Link to="/" className="brand"><span className="brand-mark"><Flower2 size={22}/></span><span><b>SIP DESA</b><small>OPERATOR PANEL</small></span></Link><div className="side-label">MENU UTAMA</div>{items.map(([label,Icon])=><button key={label as string} className={active===label?'side-item active':'side-item'} onClick={()=>{setActive(label as string);setMenu(false)}}>{<Icon size={18}/>}<span>{label as string}</span>{label==='Pelayanan surat'&&<i>8</i>}</button>)}<div className="sidebar-bottom"><div className="operator-user"><span className="operator-avatar">OP</span><div><b>Operator Desa</b><small>Administrator</small></div></div><Link to="/" className="side-item"><Globe2 size={18}/> Lihat website</Link></div></aside><main className="operator-main"><header className="operator-top"><button className="mobile-toggle" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">PANEL PENGELOLA</span><b>{active}</b></div><div className="operator-top-right"><span className="preview-pill">PREVIEW</span><button className="icon-button"><Bell size={18}/></button><span className="operator-avatar">OP</span></div></header><div className="operator-content">{active === 'Data warga' ? <WargaManager/> : active === 'Pelayanan surat' ? <ServiceManager/> : <><div className="dashboard-welcome"><div><span className="eyebrow">JUMAT, 1 JANUARI 2027</span><h1>Selamat datang, Operator.</h1><p>Berikut ringkasan aktivitas portal Desa Maju hari ini.</p></div><button className="btn btn-dark" onClick={()=>setActive('Konten website')}>Kelola konten <ArrowRight size={16}/></button></div><div className="stats-grid">{[{label:'Pengajuan masuk',value:'12',delta:'4 perlu diperiksa',icon:FileText},{label:'Sedang diproses',value:'08',delta:'Dalam antrean layanan',icon:Clock3},{label:'Selesai bulan ini',value:'46',delta:'Per 1 Januari 2027',icon:CheckCircle2},{label:'Aspirasi warga',value:'05',delta:'2 belum ditanggapi',icon:MessageCircle}].map(s=><div className="stat-card" key={s.label}><span className="stat-icon"><s.icon size={19}/></span><small>{s.label}</small><strong>{s.value}</strong><span className="stat-delta">{s.delta}</span></div>)}</div><div className="dashboard-grid"><section className="panel recent-panel"><div className="panel-head"><div><span className="eyebrow">AKTIVITAS TERBARU</span><h2>Pengajuan pelayanan</h2></div><button className="plain-link" onClick={()=>setActive('Pelayanan surat')}>Lihat semua <ArrowRight size={14}/></button></div><div className="table-wrap"><table><thead><tr><th>PEMOHON</th><th>JENIS SURAT</th><th>TANGGAL</th><th>STATUS</th></tr></thead><tbody>{[['Siti Aminah','Surat Domisili','01 Jan 2027','Menunggu'],['Budi Santoso','Surat Usaha','31 Des 2026','Diproses'],['Dewi Lestari','Pengantar SKCK','30 Des 2026','Selesai'],['Agus Pratama','Surat Domisili','30 Des 2026','Menunggu']].map(row=><tr key={row[0]}><td><b>{row[0]}</b></td><td>{row[1]}</td><td>{row[2]}</td><td><span className={'status '+(row[3]==='Selesai'?'done':row[3]==='Diproses'?'process':'waiting')}>{row[3]}</span></td></tr>)}</tbody></table></div></section><section className="panel agenda-panel"><div className="panel-head"><div><span className="eyebrow">PENGINGAT</span><h2>Agenda desa</h2></div><CalendarDays size={19}/></div>{[['05 Jan','Rapat koordinasi perangkat'],['08 Jan','Pelayanan terpadu warga'],['12 Jan','Musyawarah dusun']].map(a=><div className="agenda-row" key={a[0]}><span>{a[0]}</span><b>{a[1]}</b></div>)}<button className="agenda-add" onClick={()=>alert('Pengelolaan agenda akan diaktifkan pada tahap CMS.')}>+ Tambah agenda</button></section></div><div className="preview-notice"><ShieldCheck size={19}/><div><b>Data simulasi untuk preview</b><p>Angka, nama, dan aktivitas pada dashboard ini adalah data fiktif. Autentikasi dan database belum diaktifkan.</p></div></div></>}</div></main></div>
}

export default function App() {
 const location=useLocation()
 const isOperator=location.pathname.startsWith('/operator')
 const isDashboard=isOperator||location.pathname.startsWith('/demo')
 return <>{!isDashboard&&<Header/>}<Routes><Route path="/" element={<Home/>}/><Route path="/profil" element={<InfoPage type="profil"/>}/><Route path="/berita" element={<InfoPage type="berita"/>}/><Route path="/pengumuman" element={<InfoPage type="pengumuman"/>}/><Route path="/pelayanan" element={<InfoPage type="pelayanan"/>}/><Route path="/aspirasi" element={<InfoPage type="aspirasi"/>}/><Route path="/masuk" element={<Login/>}/><Route path="/demo/warga" element={<DemoPortal role="warga"/>}/><Route path="/demo/admin" element={<DemoPortal role="admin"/>}/><Route path="/operator/masuk" element={<OperatorLogin/>}/><Route path="/operator/setup" element={<OperatorSetup/>}/><Route path="/operator" element={<OperatorGate><Operator/></OperatorGate>}/><Route path="*" element={<Home/>}/></Routes>{!isDashboard&&location.pathname!=='/masuk'&&<Footer/>}</>
}
