import { useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Leaf } from 'lucide-react';

const ProposalPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      {/* ── Screen-only toolbar ── */}
      <div className="print:hidden sticky top-0 z-50 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-semibold transition-colors"
        >
          <ArrowLeft size={16} /> Kembali
        </button>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
              <Leaf size={14} className="text-white" />
            </div>
            <span className="font-bold text-slate-800 text-sm">TrashAudit-AI — Proposal</span>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-all"
          >
            <Printer size={15} /> Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* ── Print pages container ── */}
      <div className="proposal-root mx-auto max-w-[210mm] px-6 py-8 print:px-0 print:py-0 print:max-w-none">

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/*  HALAMAN 1 — LATAR BELAKANG & TUJUAN                         */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="proposal-page bg-white rounded-2xl shadow-sm mb-8 print:rounded-none print:shadow-none print:mb-0 overflow-hidden">
          {/* Cover header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-10 text-white print:p-12">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Leaf size={24} className="text-white" />
              </div>
              <div>
                <div className="text-emerald-100 text-sm font-semibold tracking-widest uppercase">Proposal Pengembangan Platform</div>
                <div className="text-white font-black text-2xl leading-none mt-0.5">TrashAudit-AI</div>
              </div>
            </div>
            <h1 className="text-3xl font-black leading-tight mb-3">
              Sistem Manajemen Pemilahan Sampah Sekolah<br />Berbasis Kecerdasan Buatan
            </h1>
            <p className="text-emerald-100 text-base">
              Platform terintegrasi pengelolaan sampah multi-peran: Operator · Koordinator P5 · Kepala Sekolah
            </p>
            <div className="mt-6 flex gap-4 text-sm">
              <span className="bg-white/20 px-3 py-1 rounded-full">Versi 1.0</span>
              <span className="bg-white/20 px-3 py-1 rounded-full">LKS Nasional 2026</span>
              <span className="bg-white/20 px-3 py-1 rounded-full">Bidang IT Software Solutions</span>
            </div>
          </div>

          <div className="p-10 print:p-12">
            {/* Latar Belakang */}
            <section className="mb-8">
              <h2 className="text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-700 flex items-center justify-center text-xs font-black">1</span>
                Latar Belakang
              </h2>
              <p className="text-slate-700 text-sm leading-relaxed mb-3">
                Pengelolaan sampah di lingkungan sekolah menjadi tantangan nyata yang dihadapi hampir seluruh institusi pendidikan di Indonesia. Data Kementerian Lingkungan Hidup dan Kehutanan (KLHK) mencatat bahwa sektor pendidikan menyumbang sekitar <strong>4,2%</strong> dari total timbulan sampah perkotaan, dengan tingkat pemilahan yang masih rendah — rata-rata di bawah 30% dari total volume yang dihasilkan.
              </p>
              <p className="text-slate-700 text-sm leading-relaxed mb-3">
                Kondisi ini diperparah oleh tiga faktor utama: (1) ketiadaan sistem monitoring yang real-time dan terukur, (2) proses pemilahan yang masih mengandalkan pengawasan manual tanpa umpan balik data, dan (3) absennya mekanisme akuntabilitas yang menghubungkan aktivitas tingkat kelas dengan evaluasi strategis kepala sekolah.
              </p>
              <p className="text-slate-700 text-sm leading-relaxed">
                Program <strong>Adiwiyata</strong> — penghargaan tertinggi Kementerian Lingkungan Hidup untuk sekolah berbudaya lingkungan — mensyaratkan compliance rate pemilahan sampah minimal 90%. Tanpa sistem monitoring efektif, target ini sulit dicapai secara konsisten dan terverifikasi.
              </p>
            </section>

            <div className="border-t border-slate-100 pt-8 mb-8">
              <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-700 flex items-center justify-center text-xs font-black">2</span>
                Tujuan
              </h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-3 py-2.5 font-bold text-slate-600 border border-slate-200 w-8">#</th>
                    <th className="text-left px-3 py-2.5 font-bold text-slate-600 border border-slate-200">Tujuan</th>
                    <th className="text-left px-3 py-2.5 font-bold text-slate-600 border border-slate-200">Indikator Keberhasilan</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['1', 'Mengotomasi deteksi klasifikasi sampah', 'Akurasi deteksi AI ≥ 90%'],
                    ['2', 'Menyediakan monitoring compliance real-time', 'Data tersedia < 5 menit setelah scan'],
                    ['3', 'Mendukung pencapaian target Adiwiyata', 'Compliance rate sekolah ≥ 90%'],
                    ['4', 'Memberikan rekomendasi intervensi berbasis data', 'Penurunan kontaminasi ≥ 25% per kuartal'],
                    ['5', 'Mengurangi jejak karbon sekolah', 'Estimasi CO₂ direduksi terukur per periode'],
                  ].map(([no, tujuan, indikator]) => (
                    <tr key={no} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 border border-slate-200 text-center font-bold text-emerald-600">{no}</td>
                      <td className="px-3 py-2.5 border border-slate-200 text-slate-800">{tujuan}</td>
                      <td className="px-3 py-2.5 border border-slate-200 text-slate-600">{indikator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 pt-8">
              <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-700 flex items-center justify-center text-xs font-black">3</span>
                Ruang Lingkup
              </h2>
              <p className="text-slate-700 text-sm leading-relaxed mb-4">
                Platform mencakup <strong>15 ruangan aktif (201–215)</strong> dengan tiga kategori sampah utama dalam sistem 3-warna-tong:
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { color: 'bg-emerald-500', label: 'Hijau (Organik)', desc: 'Sisa makanan, daun, kertas basah' },
                  { color: 'bg-pink-500', label: 'Pink (Anorganik)', desc: 'Plastik, botol, kaleng, kertas kering' },
                  { color: 'bg-yellow-500', label: 'Kuning (Residu)', desc: 'Sampah terkontaminasi, tidak dapat didaur ulang' },
                ].map(c => (
                  <div key={c.label} className="border border-slate-200 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className={`w-3 h-3 rounded-full ${c.color}`} />
                      <span className="font-bold text-slate-800 text-xs">{c.label}</span>
                    </div>
                    <p className="text-slate-500 text-[11px]">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 text-right text-[10px] text-slate-400">Halaman 1 dari 4 · TrashAudit-AI · LKS Nasional 2026</div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/*  HALAMAN 2 — DESKRIPSI SISTEM & FITUR                        */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="proposal-page bg-white rounded-2xl shadow-sm mb-8 print:rounded-none print:shadow-none print:mb-0 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-violet-600 px-10 py-6 print:px-12">
            <div className="text-blue-100 text-xs font-semibold uppercase tracking-widest mb-1">Halaman 2</div>
            <h2 className="text-white font-black text-2xl">Deskripsi Sistem & Fitur</h2>
          </div>

          <div className="p-10 print:p-12">
            {/* Arsitektur peran */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Arsitektur Peran</h3>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                {[
                  { role: 'Kepala Sekolah', color: 'bg-amber-500', text: 'text-amber-700', border: 'border-amber-200', bg: 'bg-amber-50', features: ['Executive Summary', 'Compliance Rate & Tren', 'CO₂ Reduction', 'Adiwiyata Score'] },
                  { role: 'Koordinator P5', color: 'bg-violet-500', text: 'text-violet-700', border: 'border-violet-200', bg: 'bg-violet-50', features: ['Monitoring Taktis', 'AI Rekomendasi', 'Progress Scan Harian', 'Akurasi Deteksi AI'] },
                  { role: 'Operator', color: 'bg-emerald-500', text: 'text-emerald-700', border: 'border-emerald-200', bg: 'bg-emerald-50', features: ['Scan Timbangan (AI)', 'Klasifikasi Sampah (AI)', 'Submit & Validasi Data', 'Riwayat Mingguan'] },
                ].map((item, i) => (
                  <div key={item.role} className="flex items-start gap-3 mb-3 last:mb-0">
                    {i < 2 && <div className="absolute ml-[10px] mt-10 w-px h-7 bg-slate-300" style={{ position: 'relative', left: 10, top: 40, display: 'none' }} />}
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color} flex-shrink-0 mt-1.5`} />
                    <div className={`flex-1 border ${item.border} ${item.bg} rounded-xl p-3`}>
                      <div className={`font-bold text-sm ${item.text} mb-1`}>{item.role}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.features.map(f => (
                          <span key={f} className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* A. Operator */}
            <section className="mb-6">
              <h3 className="text-base font-black text-slate-900 mb-3 flex items-center gap-2">
                <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">A</span>
                Dashboard Operator — Meja Sortir Digital
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-bold text-slate-800 text-sm mb-2">Fase 1 — Scan Timbangan</div>
                  <p className="text-slate-600 text-xs leading-relaxed mb-2">Foto timbangan analog diproses Gemini Vision API. AI mengekstrak otomatis: warna tong, nomor ruangan, dan berat awal (kg).</p>
                  <p className="text-slate-500 text-xs">Berat dialokasikan eksklusif ke satu kategori sesuai warna tong — tidak dibagi rata.</p>
                </div>
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-bold text-slate-800 text-sm mb-2">Fase 2 — Klasifikasi Sampah</div>
                  <p className="text-slate-600 text-xs leading-relaxed mb-2">Sampah ditebar di meja sortir, difoto, AI mengklasifikasikan setiap item ke organik/anorganik/residu.</p>
                  <p className="text-slate-500 text-xs">Contamination% = item yang berada di tong yang salah / total pcs × 100.</p>
                </div>
              </div>
            </section>

            {/* B. Koordinator */}
            <section className="mb-6">
              <h3 className="text-base font-black text-slate-900 mb-3 flex items-center gap-2">
                <span className="bg-violet-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">B</span>
                Dashboard Koordinator — Manajemen Taktis
              </h3>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">Fitur</th>
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">Deskripsi</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Peringkat Kepatuhan', '15 ruangan diurutkan by compliance%, dilengkapi badge kontaminasi warna & trend'],
                    ['Tren per Zona', 'Chart kepatuhan 4 minggu / 6 bulan, dibagi Zona A (201-205), B (206-210), C (211-215)'],
                    ['Rekomendasi AI', '5 rekomendasi tindakan prioritas berdasarkan pola kontaminasi, bisa ditandai Selesai'],
                    ['Progress Scan Harian', 'Real-time status 15 ruangan: sudah scan vs menunggu, operator aktif'],
                    ['Akurasi Deteksi AI', 'Human-in-the-loop tracking: akurasi 92%, 8% koreksi dari 1.247 deteksi'],
                  ].map(([f, d]) => (
                    <tr key={f}>
                      <td className="px-3 py-2 border border-slate-200 font-semibold text-slate-800 whitespace-nowrap">{f}</td>
                      <td className="px-3 py-2 border border-slate-200 text-slate-600">{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* C. Kepsek */}
            <section>
              <h3 className="text-base font-black text-slate-900 mb-3 flex items-center gap-2">
                <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">C</span>
                Dashboard Kepala Sekolah — Executive Summary
              </h3>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">KPI Card</th>
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">Nilai Diproses</th>
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">Cara Hitung</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Total Sampah', 'totalWaste / 1000 Ton', 'Σ organik + anorganik + residu per periode'],
                    ['Compliance Rate', 'avgCompliance %', 'Rata-rata compliance seluruh data point aktif'],
                    ['Ruang Capai Target', 'roomsCapaiTarget / 15', 'Count ruangan dengan compliance ≥ 90%'],
                    ['Reduksi Karbon', 'totalWaste × 0.00165 Ton CO₂', 'Faktor emisi IPCC untuk waste diversion'],
                  ].map(([k, v, c]) => (
                    <tr key={k}>
                      <td className="px-3 py-2 border border-slate-200 font-semibold text-slate-800">{k}</td>
                      <td className="px-3 py-2 border border-slate-200 font-mono text-emerald-700 text-[11px]">{v}</td>
                      <td className="px-3 py-2 border border-slate-200 text-slate-600">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className="mt-8 text-right text-[10px] text-slate-400">Halaman 2 dari 4 · TrashAudit-AI · LKS Nasional 2026</div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/*  HALAMAN 3 — ARSITEKTUR TEKNIS                               */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="proposal-page bg-white rounded-2xl shadow-sm mb-8 print:rounded-none print:shadow-none print:mb-0 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-700 to-slate-900 px-10 py-6 print:px-12">
            <div className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">Halaman 3</div>
            <h2 className="text-white font-black text-2xl">Arsitektur Teknis</h2>
          </div>

          <div className="p-10 print:p-12">
            {/* Stack */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Stack Teknologi</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    layer: 'Frontend', color: 'border-blue-200 bg-blue-50', hdr: 'bg-blue-600',
                    items: ['React 18 + Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts (Area/Line/Bar/Pie)', 'React Router v6', 'Axios · React Hot Toast'],
                  },
                  {
                    layer: 'Backend', color: 'border-violet-200 bg-violet-50', hdr: 'bg-violet-600',
                    items: ['FastAPI (Python)', 'SQLAlchemy ORM', 'Alembic Migrations', 'JWT Authentication', 'Pydantic Schemas', 'PostgreSQL'],
                  },
                  {
                    layer: 'AI Layer', color: 'border-emerald-200 bg-emerald-50', hdr: 'bg-emerald-600',
                    items: ['Gemini Vision API', 'gemini-2.0-flash', 'Structured JSON Output', 'Temperature 0', 'scale_scan model', 'sorter · color_detect'],
                  },
                ].map(s => (
                  <div key={s.layer} className={`border ${s.color} rounded-xl overflow-hidden`}>
                    <div className={`${s.hdr} text-white text-xs font-bold px-3 py-2`}>{s.layer}</div>
                    <ul className="p-3 space-y-1">
                      {s.items.map(i => (
                        <li key={i} className="text-xs text-slate-700 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-slate-400 flex-shrink-0" />
                          {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Alur data */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Alur Data</h3>
              <div className="flex items-stretch gap-0 border border-slate-200 rounded-xl overflow-hidden text-xs">
                {[
                  { step: '1', label: 'Foto Timbangan', sub: 'Operator ambil foto tong + timbangan', color: 'bg-slate-50' },
                  { step: '2', label: 'Gemini Vision', sub: 'Ekstrak warna, ruangan, berat (kg)', color: 'bg-blue-50' },
                  { step: '3', label: 'Validasi Duplikat', sub: 'Cek ruangan + warna dalam hari yang sama', color: 'bg-amber-50' },
                  { step: '4', label: 'Foto Tebar', sub: 'Klasifikasi item, hitung kontaminasi', color: 'bg-emerald-50' },
                  { step: '5', label: 'POST /submit', sub: 'Simpan ke PostgreSQL WasteTransaction', color: 'bg-violet-50' },
                  { step: '6', label: 'Agregasi', sub: 'Real-time di dashboard Koordinator & Kepsek', color: 'bg-rose-50' },
                ].map((s, i) => (
                  <div key={s.step} className={`flex-1 ${s.color} p-3 border-r border-slate-200 last:border-r-0`}>
                    <div className="font-black text-slate-400 text-lg leading-none mb-1">{s.step}</div>
                    <div className="font-bold text-slate-800 text-[11px] mb-0.5">{s.label}</div>
                    <div className="text-slate-500 text-[10px] leading-relaxed">{s.sub}</div>
                    {i < 5 && <div className="text-slate-300 text-base mt-1">→</div>}
                  </div>
                ))}
              </div>
            </section>

            {/* Model data */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Model Data & Computed Fields</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-bold text-slate-700 text-xs mb-2 uppercase tracking-wider">WasteTransaction (per scan tong)</div>
                  <div className="font-mono text-[10px] text-slate-600 space-y-0.5">
                    {['id, room_id, ruangan, warna_tong', 'week_number, year, timestamp', 'kondisi_awal_berat', 'kondisi_pemilahan_organik', 'kondisi_pemilahan_anorganik', 'kondisi_pemilahan_residu', 'kondisi_setelah_total_pcs', 'contamination_count, confidence_score'].map(f => (
                      <div key={f} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 mt-px">·</span>{f}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-bold text-slate-700 text-xs mb-2 uppercase tracking-wider">Computed Fields (frontend)</div>
                  <div className="space-y-2">
                    {[
                      ['compliance', '((total_pcs − contamination_pcs) / total_pcs) × 100'],
                      ['contamination_pct', '(contamination_pcs / total_pcs) × 100'],
                      ['laju_peningkatan', '(compliance_last − compliance_first) / (n−1)'],
                      ['co2_reduced', 'total_waste_kg × 0.00165'],
                      ['zone_avg', 'avg(compliance) per Zona A/B/C'],
                      ['proyeksi', '⌈(90 − cur) / laju⌉ periode lagi'],
                    ].map(([k, v]) => (
                      <div key={k} className="text-[10px]">
                        <span className="font-mono font-bold text-violet-700">{k}</span>
                        <span className="text-slate-400"> = </span>
                        <span className="font-mono text-slate-600">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Auth structure */}
            <section>
              <h3 className="text-base font-black text-slate-900 mb-4">Struktur Autentikasi & Routing</h3>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-[11px] text-slate-700">
                <div>JWT Token <span className="text-slate-400">──→</span> <span className="text-violet-700">role</span>: 'operator' | 'koordinator' | 'kepsek'</div>
                <div className="ml-8 mt-1 text-slate-400">│</div>
                <div className="ml-8">MainLayout <span className="text-slate-400">──→</span> NAV_CONFIGS[role] <span className="text-slate-400">──→</span> menu yang sesuai</div>
                <div className="ml-8 mt-1 text-slate-400">│</div>
                <div className="ml-8">ProtectedRoute <span className="text-slate-400">──→</span> <span className="text-emerald-700">/dashboard/operator</span></div>
                <div className="ml-28 text-slate-400">──→ <span className="text-violet-700">/dashboard/koordinator</span></div>
                <div className="ml-28 text-slate-400">──→ <span className="text-amber-700">/dashboard/kepsek</span></div>
              </div>
            </section>

            <div className="mt-8 text-right text-[10px] text-slate-400">Halaman 3 dari 4 · TrashAudit-AI · LKS Nasional 2026</div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/*  HALAMAN 4 — IMPLEMENTASI & DAMPAK                           */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="proposal-page bg-white rounded-2xl shadow-sm print:rounded-none print:shadow-none overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-700 to-teal-700 px-10 py-6 print:px-12">
            <div className="text-emerald-200 text-xs font-semibold uppercase tracking-widest mb-1">Halaman 4</div>
            <h2 className="text-white font-black text-2xl">Implementasi & Estimasi Dampak</h2>
          </div>

          <div className="p-10 print:p-12">
            {/* Roadmap */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Roadmap Implementasi</h3>
              <div className="space-y-2">
                {[
                  { fase: '1', title: 'Setup & Deploy', dur: 'Minggu 1', color: 'bg-blue-500', tasks: ['Deploy backend FastAPI + PostgreSQL', 'Konfigurasi Gemini API key', 'Seed user roles (operator/koordinator/kepsek)'] },
                  { fase: '2', title: 'Onboarding Operator', dur: 'Minggu 2', color: 'bg-violet-500', tasks: ['Training operator 15 ruangan', 'Test scan timbangan & foto sortir', 'Validasi akurasi deteksi AI pertama'] },
                  { fase: '3', title: 'Monitoring Aktif', dur: 'Minggu 3–4', color: 'bg-emerald-500', tasks: ['Operasional harian 15 ruangan', 'Monitoring dashboard koordinator', 'Evaluasi rekomendasi AI pertama'] },
                  { fase: '4', title: 'Evaluasi & Laporan', dur: 'Bulan 2+', color: 'bg-amber-500', tasks: ['Laporan Adiwiyata cetak', 'Analisis tren & proyeksi', 'Penyesuaian threshold kontaminasi'] },
                ].map(f => (
                  <div key={f.fase} className="flex gap-3">
                    <div className={`w-8 h-8 rounded-xl ${f.color} text-white flex items-center justify-center font-black text-sm flex-shrink-0 mt-0.5`}>{f.fase}</div>
                    <div className="flex-1 border border-slate-200 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-slate-800 text-sm">{f.title}</span>
                        <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-semibold">{f.dur}</span>
                      </div>
                      <ul className="space-y-0.5">
                        {f.tasks.map(t => <li key={t} className="text-[11px] text-slate-600 flex items-center gap-1.5"><span className="text-slate-300">·</span>{t}</li>)}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Dampak */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Estimasi Dampak</h3>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-black text-sm text-emerald-700 mb-3">🌱 Lingkungan</div>
                  <table className="w-full text-[10px]">
                    <thead><tr><th className="text-left text-slate-500 pb-1">Metrik</th><th className="text-right text-slate-500 pb-1">Baseline</th><th className="text-right text-slate-500 pb-1">Target</th></tr></thead>
                    <tbody className="space-y-1">
                      {[['Compliance', '~40%', '≥90%'], ['Kontaminasi', '~35%', '<10%'], ['Residu TPA', '~60%', '<30%']].map(([m, b, t]) => (
                        <tr key={m}><td className="text-slate-700 py-0.5">{m}</td><td className="text-right text-rose-500 font-semibold">{b}</td><td className="text-right text-emerald-600 font-semibold">{t}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-black text-sm text-blue-700 mb-3">⚡ Operasional</div>
                  <ul className="space-y-1.5 text-[11px] text-slate-700">
                    <li className="flex gap-1.5"><span className="text-blue-400 font-bold">·</span>Scan + klasifikasi &lt;3 menit per tong (vs 10–15 menit manual)</li>
                    <li className="flex gap-1.5"><span className="text-blue-400 font-bold">·</span>100% data tercatat, bisa diaudit per hari & ruangan</li>
                    <li className="flex gap-1.5"><span className="text-blue-400 font-bold">·</span>Intervensi prediktif (AI), bukan menunggu laporan mingguan</li>
                  </ul>
                </div>
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="font-black text-sm text-amber-700 mb-3">💰 Finansial</div>
                  <ul className="space-y-1.5 text-[11px] text-slate-700">
                    <li className="flex gap-1.5"><span className="text-amber-500 font-bold">·</span>Sampah anorganik terpilah → layak jual ke vendor daur ulang</li>
                    <li className="flex gap-1.5"><span className="text-amber-500 font-bold">·</span>Estimasi: 120 kg/minggu × Rp 4.000/kg</li>
                    <li className="flex gap-1.5"><span className="text-amber-500 font-bold">·</span><strong>± Rp 24.000.000/tahun</strong> dari penjualan anorganik</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Keunggulan */}
            <section className="mb-8">
              <h3 className="text-base font-black text-slate-900 mb-4">Keunggulan Kompetitif</h3>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-3 py-2 font-bold text-slate-600 border border-slate-200">Aspek</th>
                    <th className="text-left px-3 py-2 font-bold text-rose-600 border border-slate-200">Sistem Manual</th>
                    <th className="text-left px-3 py-2 font-bold text-emerald-700 border border-slate-200">TrashAudit-AI</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Deteksi', 'Mata manusia', 'Gemini Vision AI (akurasi 92%)'],
                    ['Data', 'Formulir kertas', 'Real-time dashboard'],
                    ['Laporan', 'Mingguan, manual', 'Otomatis, multi-periode (Minggu/Bulan/6Bulan/Tahunan)'],
                    ['Intervensi', 'Reaktif', 'Prediktif — rekomendasi AI prioritas otomatis'],
                    ['Adiwiyata', 'Sulit dibuktikan', 'Skor terukur 0–100, laporan cetak langsung'],
                    ['Karbon', 'Tidak dihitung', 'CO₂ direduksi terkomputasi + ekuivalensi pohon'],
                  ].map(([a, m, e]) => (
                    <tr key={a} className="hover:bg-slate-50">
                      <td className="px-3 py-2 border border-slate-200 font-semibold text-slate-800">{a}</td>
                      <td className="px-3 py-2 border border-slate-200 text-rose-600">{m}</td>
                      <td className="px-3 py-2 border border-slate-200 text-emerald-700 font-medium">{e}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Kesimpulan */}
            <section className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-5">
              <h3 className="font-black text-emerald-900 text-sm mb-2">Kesimpulan</h3>
              <p className="text-emerald-800 text-xs leading-relaxed mb-3">
                TrashAudit-AI bukan sekadar aplikasi pencatatan — melainkan ekosistem pengelolaan sampah cerdas yang mengintegrasikan tiga lapisan keputusan: <strong>Operasional</strong> (scan cepat, AI klasifikasikan, data otomatis tersimpan), <strong>Taktis</strong> (monitoring 15 ruangan, intervensi berbasis data), dan <strong>Strategis</strong> (compliance trend, proyeksi Adiwiyata, dampak karbon terukur).
              </p>
              <p className="text-emerald-700 text-xs leading-relaxed">
                Dengan menempatkan data sebagai pusat pengambilan keputusan, TrashAudit-AI memberikan sekolah kemampuan untuk tidak hanya <em>mencapai</em>, tapi <em>membuktikan</em> dan <em>mempertahankan</em> standar lingkungan terbaik — menuju Adiwiyata Mandiri dan budaya pemilahan sampah yang berkelanjutan.
              </p>
              <div className="mt-3 flex gap-4 text-[10px] text-emerald-600">
                <span>React 18 + FastAPI + PostgreSQL + Gemini Vision API</span>
                <span>·</span>
                <span>TrashAudit-AI v1.0 · LKS Nasional 2026</span>
              </div>
            </section>

            <div className="mt-8 text-right text-[10px] text-slate-400">Halaman 4 dari 4 · TrashAudit-AI · LKS Nasional 2026</div>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          @page { size: A4; margin: 15mm 18mm; }
          .proposal-page { page-break-after: always; }
          .proposal-page:last-child { page-break-after: avoid; }
          body { background: white !important; }
          .proposal-root { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default ProposalPage;
