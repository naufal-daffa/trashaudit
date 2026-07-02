import { useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Leaf, LogIn, Camera, ScanLine, BarChart2, TrendingUp, Shield, MessageCircle, Eye, CheckCircle, AlertTriangle, Scale, Recycle, Trash2 } from 'lucide-react';

// ─── Reusable components ────────────────────────────────────────────────────

const PageWrapper = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-sm mb-8 print:rounded-none print:shadow-none print:mb-0 overflow-hidden ${className}`}>
    {children}
  </div>
);

const PageHeader = ({ color = 'from-emerald-600 to-teal-600', children }) => (
  <div className={`bg-gradient-to-r ${color} p-8 text-white print:p-10`}>
    {children}
  </div>
);

const Section = ({ title, icon: Icon, color = 'text-emerald-600', children }) => (
  <div className="mb-8">
    <div className="flex items-center gap-2 mb-4">
      {Icon && <Icon size={20} className={color} />}
      <h3 className={`text-lg font-bold text-slate-800`}>{title}</h3>
    </div>
    {children}
  </div>
);

const Step = ({ num, title, desc, color = 'bg-emerald-600' }) => (
  <div className="flex gap-4 mb-4">
    <div className={`${color} text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5`}>
      {num}
    </div>
    <div>
      <p className="font-semibold text-slate-800 text-sm">{title}</p>
      <p className="text-slate-500 text-sm mt-0.5 leading-relaxed">{desc}</p>
    </div>
  </div>
);

const InfoBox = ({ color = 'bg-emerald-50 border-emerald-200', icon: Icon, iconColor = 'text-emerald-600', title, children }) => (
  <div className={`${color} border rounded-xl p-4 mb-4`}>
    <div className="flex items-start gap-3">
      {Icon && <Icon size={16} className={`${iconColor} flex-shrink-0 mt-0.5`} />}
      <div>
        {title && <p className={`font-semibold text-sm ${iconColor} mb-1`}>{title}</p>}
        <div className="text-slate-600 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  </div>
);

const RoleBadge = ({ role, color }) => (
  <span className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border ${color}`}>{role}</span>
);

const Divider = () => <hr className="border-slate-100 my-6 print:my-4" />;

// ─── Main Component ─────────────────────────────────────────────────────────

const UserManualPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 font-sans">

      {/* Toolbar */}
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
            <span className="font-bold text-slate-800 text-sm">TrashAudit-AI — User Manual</span>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-all"
          >
            <Printer size={15} /> Cetak / Simpan PDF
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[210mm] px-6 py-8 print:px-0 print:py-0 print:max-w-none">

        {/* ══════════════════════════════════════════════════════════════════
            HALAMAN 1 — COVER & GAMBARAN UMUM
        ══════════════════════════════════════════════════════════════════ */}
        <PageWrapper>
          <PageHeader>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Leaf size={24} className="text-white" />
              </div>
              <div>
                <p className="text-emerald-100 text-xs font-semibold uppercase tracking-widest">Panduan Pengguna Sistem</p>
                <h1 className="text-white font-black text-3xl leading-none mt-0.5">TrashAudit-AI</h1>
              </div>
            </div>
            <p className="text-emerald-100 text-sm leading-relaxed max-w-lg">
              Sistem Manajemen, Logistik & Evaluasi Budaya Pemilahan Sampah Sekolah Berbasis Kecerdasan Buatan (AI).
              Dokumen ini memandu seluruh pengguna sistem dalam menjalankan tugas masing-masing.
            </p>
            <div className="flex gap-3 mt-6 flex-wrap">
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">Versi 1.0.0</span>
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">Juli 2026</span>
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">LKS Nasional</span>
            </div>
          </PageHeader>

          <div className="p-8 print:p-10">
            {/* Ringkasan Sistem */}
            <Section title="Gambaran Umum Sistem" icon={Leaf}>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                TrashAudit-AI adalah platform digital untuk mendukung program pemilahan sampah di lingkungan sekolah.
                Sistem menggunakan teknologi <strong>Computer Vision (YOLO)</strong> dan <strong>Gemini Vision AI</strong> untuk
                mengotomatisasi proses identifikasi sampah, penimbangan, dan deteksi kontaminasi secara real-time.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { icon: Camera, label: 'Scan Otomatis', desc: 'Foto timbangan dianalisis AI untuk ekstrak data berat & ruangan', color: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600' },
                  { icon: ScanLine, label: 'Klasifikasi AI', desc: 'Sampah terebar diklasifikasi organik / anorganik / residu', color: 'bg-sky-500/10 border-sky-500/25 text-sky-600' },
                  { icon: BarChart2, label: 'Analitik Real-Time', desc: 'Dashboard monitoring kepatuhan, kontaminasi & logistik', color: 'bg-violet-500/10 border-violet-500/25 text-violet-600' },
                ].map(({ icon: Icon, label, desc, color }) => (
                  <div key={label} className={`${color} border rounded-xl p-4 text-center`}>
                    <Icon size={24} className="mx-auto mb-2" />
                    <p className="font-bold text-slate-800 text-sm">{label}</p>
                    <p className="text-slate-500 text-xs mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Kategori sampah */}
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Kategori Sampah</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Leaf, label: 'Organik', color: 'bg-emerald-500', tong: 'Tong Hijau', contoh: 'Sisa makanan, daun, kertas basah' },
                  { icon: Recycle, label: 'Anorganik', color: 'bg-rose-500', tong: 'Tong Pink', contoh: 'Plastik, botol, kaleng, kaca' },
                  { icon: Trash2, label: 'Residu', color: 'bg-amber-500', tong: 'Tong Kuning', contoh: 'Sachet, styrofoam, pembalut' },
                ].map(({ icon: Icon, label, color, tong, contoh }) => (
                  <div key={label} className="border border-slate-200 rounded-xl p-3">
                    <div className={`${color} w-8 h-8 rounded-lg flex items-center justify-center mb-2`}>
                      <Icon size={16} className="text-white" />
                    </div>
                    <p className="font-bold text-slate-800 text-sm">{label}</p>
                    <p className="text-xs text-slate-500 font-semibold">{tong}</p>
                    <p className="text-xs text-slate-400 mt-1">{contoh}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Divider />

            {/* Daftar Akun */}
            <Section title="Peran Pengguna" icon={Shield}>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs">Peran</th>
                      <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs">Akses</th>
                      <th className="text-left px-4 py-3 font-semibold text-slate-600 text-xs">Fungsi Utama</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { role: 'Operator', badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-300', access: '/dashboard/operator', func: 'Input data pemilahan harian — scan timbangan & foto sortir' },
                      { role: 'Koordinator', badge: 'bg-sky-500/10 text-sky-700 border-sky-300', access: '/dashboard/koordinator', func: 'Monitoring kepatuhan, analitik kontaminasi, manajemen logistik' },
                      { role: 'Kepala Sekolah', badge: 'bg-amber-500/10 text-amber-700 border-amber-300', access: '/dashboard/kepsek', func: 'Executive summary, tren jangka panjang, laporan keberlanjutan' },
                    ].map(r => (
                      <tr key={r.role} className="border-b border-slate-100 last:border-0">
                        <td className="px-4 py-3"><RoleBadge role={r.role} color={r.badge} /></td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.access}</td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{r.func}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          </div>
        </PageWrapper>

        {/* ══════════════════════════════════════════════════════════════════
            HALAMAN 2 — LOGIN & PANDUAN OPERATOR
        ══════════════════════════════════════════════════════════════════ */}
        <PageWrapper>
          <PageHeader color="from-slate-700 to-slate-800">
            <p className="text-slate-300 text-xs font-semibold uppercase tracking-widest mb-1">Bab 1</p>
            <h2 className="text-white font-black text-2xl">Login & Panduan Operator</h2>
            <p className="text-slate-300 text-sm mt-2">Cara masuk ke sistem dan menjalankan alur kerja pemilahan sampah harian.</p>
          </PageHeader>

          <div className="p-8 print:p-10">
            {/* Login */}
            <Section title="1.1 — Login ke Sistem" icon={LogIn} color="text-slate-700">
              <Step num={1} color="bg-slate-700" title="Buka halaman login"
                desc="Akses sistem melalui browser. Halaman login akan tampil otomatis." />
              <Step num={2} color="bg-slate-700" title="Masukkan username dan kata sandi"
                desc="Ketik username sesuai akun yang diberikan administrator. Gunakan ikon mata (👁) di sebelah kanan field kata sandi untuk menampilkan/menyembunyikan karakter." />
              <Step num={3} color="bg-slate-700" title="Klik tombol Masuk ke Dashboard"
                desc="Sistem akan mengarahkan otomatis ke halaman sesuai peran (Operator / Koordinator / Kepala Sekolah)." />

              <InfoBox color="bg-amber-50 border-amber-200" icon={AlertTriangle} iconColor="text-amber-600" title="Penting">
                Jika muncul pesan <em>"Username atau password salah"</em>, pastikan Caps Lock tidak aktif dan username sudah benar.
                Hubungi administrator jika akun terblokir.
              </InfoBox>
            </Section>

            <Divider />

            {/* Operator - Fase 1 */}
            <Section title="1.2 — Alur Kerja Operator: Fase 1 — Scan Timbangan" icon={Scale} color="text-emerald-600">
              <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                Setelah login sebagai <RoleBadge role="Operator" color="bg-emerald-500/10 text-emerald-700 border-emerald-300" />, halaman
                <strong> Meja Sortir</strong> akan tampil. Alur kerja terdiri dari <strong>2 fase berurutan</strong>.
              </p>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-5">
                <p className="font-bold text-emerald-700 text-sm mb-1">Fase 1 — Kondisi Awal (Hulu)</p>
                <p className="text-emerald-600 text-xs">Tujuan: Merekam berat awal sampah, warna tong, dan nomor ruangan dari foto timbangan.</p>
              </div>

              <Step num={1} title="Klik tombol 'Buka Kamera Scan Timbangan'"
                desc="Kamera belakang perangkat akan aktif secara otomatis. Pastikan izin kamera telah diberikan di browser." />
              <Step num={2} title="Arahkan kamera ke timbangan"
                desc="Pastikan layar timbangan, label warna tong, dan nomor ruangan terlihat jelas dalam frame. Gunakan panduan sudut (corner guide) sebagai referensi." />
              <Step num={3} title="Klik 'Scan Timbangan'"
                desc="AI akan menganalisis foto dan mengekstrak data: Warna Tong (Hijau/Pink/Kuning), Nomor Ruangan (misal: 205), dan Berat per Kategori (kg)." />
              <Step num={4} title="Verifikasi hasil di panel kiri"
                desc="Pastikan warna tong, nomor ruangan, dan berat sudah benar. Jika deteksi tidak sempurna, gunakan form input manual yang akan muncul otomatis." />
              <Step num={5} title="Klik 'Lanjut ke Sortir'"
                desc="Setelah data Fase 1 terisi, tombol ini akan aktif. Klik untuk melanjutkan ke Fase 2." />

              <InfoBox color="bg-sky-50 border-sky-200" icon={Camera} iconColor="text-sky-600" title="Tips Foto Terbaik">
                <ul className="space-y-1 text-xs">
                  <li>• Pastikan pencahayaan cukup — hindari bayangan di layar timbangan</li>
                  <li>• Jarak optimal: 20–40 cm dari timbangan</li>
                  <li>• Posisi kamera: tegak lurus (tidak miring) agar angka terbaca jelas</li>
                  <li>• Jika AI gagal mendeteksi, isi manual — confidence akan tercatat 100%</li>
                </ul>
              </InfoBox>
            </Section>
          </div>
        </PageWrapper>

        {/* ══════════════════════════════════════════════════════════════════
            HALAMAN 3 — OPERATOR FASE 2 & DATA MINGGUAN
        ══════════════════════════════════════════════════════════════════ */}
        <PageWrapper>
          <PageHeader color="from-emerald-600 to-teal-600">
            <p className="text-emerald-100 text-xs font-semibold uppercase tracking-widest mb-1">Bab 1 — Lanjutan</p>
            <h2 className="text-white font-black text-2xl">Panduan Operator (Lanjutan)</h2>
            <p className="text-emerald-100 text-sm mt-2">Fase 2 klasifikasi sampah, melihat data mingguan, dan navigasi sidebar.</p>
          </PageHeader>

          <div className="p-8 print:p-10">
            {/* Operator - Fase 2 */}
            <Section title="1.3 — Fase 2 — Klasifikasi Sampah (Hilir)" icon={ScanLine} color="text-teal-600">
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-5">
                <p className="font-bold text-teal-700 text-sm mb-1">Fase 2 — Kondisi Pemilahan</p>
                <p className="text-teal-600 text-xs">Tujuan: AI menghitung jumlah item per kategori dan mendeteksi kontaminasi (item yang masuk tong yang salah).</p>
              </div>

              <Step num={1} title="Tebar sampah di area sortir"
                desc="Keluarkan sampah dari tong ke permukaan datar (meja sortir / lantai bersih) dan sebarkan agar semua item terlihat." />
              <Step num={2} title="Klik 'Buka Kamera Foto Sampah'"
                desc="Kamera akan aktif. Arahkan ke area sortir. Pastikan semua item terlihat dalam satu frame." />
              <Step num={3} title="Klik 'Scan Sampah' untuk analisis AI"
                desc="YOLO AI akan mendeteksi dan mengklasifikasikan setiap item: organik (hijau), anorganik (merah), residu (kuning). Proses berlangsung 2–5 detik." />
              <Step num={4} title="Cek hasil klasifikasi di panel kiri"
                desc="Jumlah item per kategori dan jumlah kontaminasi tampil otomatis. Kontaminasi = item yang berada di tong yang tidak sesuai kategorinya." />
              <Step num={5} title="Data tersimpan otomatis"
                desc="Setelah foto berhasil dianalisis, data langsung tersimpan ke server. Muncul notifikasi hijau bertuliskan 'Data berhasil disimpan!'" />
              <Step num={6} title="Lanjut tong berikutnya atau lihat rekap"
                desc="Klik 'Lanjut Scan Tong Berikutnya' untuk mengulang dari Fase 1, atau 'Lihat Data Mingguan' untuk melihat rekap sesi ini." />

              <div className="grid grid-cols-2 gap-4 mt-4">
                <InfoBox color="bg-emerald-50 border-emerald-200" icon={CheckCircle} iconColor="text-emerald-600" title="Tidak Ada Kontaminasi">
                  Semua item sesuai kategori tong. Data tersimpan normal. Lanjutkan ke tong berikutnya.
                </InfoBox>
                <InfoBox color="bg-rose-50 border-rose-200" icon={AlertTriangle} iconColor="text-rose-600" title="Ada Kontaminasi">
                  Item terdeteksi di tong yang salah. Jumlah kontaminasi tercatat otomatis. Gunakan info ini untuk edukasi ruangan tersebut.
                </InfoBox>
              </div>
            </Section>

            <Divider />

            <Section title="1.4 — Data Mingguan Operator" icon={BarChart2} color="text-slate-600">
              <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                Akses melalui <strong>menu "Data Mingguan"</strong> di sidebar kiri, atau klik tombol <strong>"Lihat Data Mingguan"</strong> setelah selesai scan.
              </p>
              <Step num={1} title="Lihat riwayat scan minggu ini"
                desc="Tabel menampilkan semua tong yang sudah diproses: nomor ruangan, warna tong, berat awal, jumlah item, dan status kontaminasi." />
              <Step num={2} title="Filter per minggu / tahun"
                desc="Gunakan dropdown di bagian atas untuk melihat data minggu-minggu sebelumnya." />

              <InfoBox color="bg-slate-50 border-slate-200" icon={AlertTriangle} iconColor="text-amber-600" title="Aturan Duplikasi">
                Setiap kombinasi ruangan + warna tong hanya bisa diinput <strong>sekali per hari</strong>. Jika sudah ada, sistem akan menampilkan peringatan dan menolak simpan.
              </InfoBox>
            </Section>

            <Divider />

            <Section title="1.5 — Navigasi Umum" icon={Shield} color="text-slate-600">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Sidebar Kiri', desc: 'Menu navigasi utama. Klik "Ciutkan" di bagian bawah untuk memperkecil sidebar.' },
                  { label: 'Tombol Keluar', desc: 'Logout dari sistem. Terdapat di bagian bawah sidebar kiri.' },
                  { label: 'Notifikasi Bell', desc: 'Ikon lonceng di header kanan — untuk pemberitahuan sistem.' },
                  { label: 'Avatar Pengguna', desc: 'Menampilkan nama dan peran akun yang sedang aktif di header kanan.' },
                ].map(item => (
                  <div key={item.label} className="border border-slate-200 rounded-xl p-3">
                    <p className="font-semibold text-slate-800 text-sm">{item.label}</p>
                    <p className="text-slate-500 text-xs mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </PageWrapper>

        {/* ══════════════════════════════════════════════════════════════════
            HALAMAN 4 — PANDUAN KOORDINATOR
        ══════════════════════════════════════════════════════════════════ */}
        <PageWrapper>
          <PageHeader color="from-sky-600 to-blue-700">
            <p className="text-sky-100 text-xs font-semibold uppercase tracking-widest mb-1">Bab 2</p>
            <h2 className="text-white font-black text-2xl">Panduan Koordinator</h2>
            <p className="text-sky-100 text-sm mt-2">Monitoring operasional, analitik kontaminasi, dan manajemen logistik gudang.</p>
          </PageHeader>

          <div className="p-8 print:p-10">
            <Section title="2.1 — Dashboard Koordinator" icon={TrendingUp} color="text-sky-600">
              <p className="text-slate-600 text-sm mb-5 leading-relaxed">
                Setelah login sebagai <RoleBadge role="Koordinator" color="bg-sky-500/10 text-sky-700 border-sky-300" />, halaman
                <strong> Manajemen Logistik</strong> akan tampil dengan 5 panel utama.
              </p>

              <div className="space-y-3 mb-5">
                {[
                  { num: 'A', title: 'KPI Cards — Ringkasan Cepat', desc: 'Tiga kartu di bagian atas menampilkan: Kepatuhan Rata-Rata (%), Ruangan Bermasalah (kontaminasi >25%), dan Ruangan Aktif (dari total 15).' },
                  { num: 'B', title: 'Grafik Tren Kepatuhan per Zona', desc: 'Line chart menunjukkan tren compliance 3 zona ruangan (Zona A: 201–205, Zona B: 206–210, Zona C: 211–215) dalam 4 minggu atau 6 bulan. Toggle periode di kanan atas grafik.' },
                  { num: 'C', title: 'Rekomendasi AI', desc: 'Panel di sebelah kanan grafik berisi daftar rekomendasi tindakan prioritas yang dihasilkan AI berdasarkan pola kontaminasi. Klik "Tandai Selesai" setelah tindakan diambil.' },
                  { num: 'D', title: 'Peringkat Kepatuhan Ruangan', desc: 'Tabel ranking semua ruangan (201–215) diurutkan dari compliance tertinggi ke terendah. Warna merah = kontaminasi tinggi (>25%), kuning = sedang, hijau = baik (<10%).' },
                  { num: 'E', title: 'Progress Scan Harian & Akurasi AI', desc: 'Panel kanan bawah: status scan operator hari ini (ruangan mana yang sudah/belum), dan akurasi model AI per kategori sampah bulan ini.' },
                ].map(item => (
                  <div key={item.num} className="flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">{item.num}</div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                      <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Divider />

            <Section title="2.2 — Menggunakan Rekomendasi AI" icon={CheckCircle} color="text-sky-600">
              <Step num={1} color="bg-sky-600" title="Identifikasi prioritas tindakan"
                desc="Rekomendasi berlabel 'HIGH' (merah) adalah yang paling mendesak — kontaminasi tinggi atau compliance di bawah 70%." />
              <Step num={2} color="bg-sky-600" title="Baca deskripsi dan tindakan yang disarankan"
                desc="Setiap rekomendasi memiliki: deskripsi masalah, tindakan yang harus diambil, estimasi dampak, dan deadline." />
              <Step num={3} color="bg-sky-600" title="Ambil tindakan nyata"
                desc="Lakukan sosialisasi, pasang poster, atau hubungi penanggung jawab ruangan yang bermasalah." />
              <Step num={4} color="bg-sky-600" title="Tandai sebagai selesai"
                desc="Klik 'Tandai Selesai →' pada kartu rekomendasi. Item akan berubah abu-abu dan ditandai 'Selesai'." />
            </Section>

            <Divider />

            <Section title="2.3 — Asisten AI Koordinator" icon={MessageCircle} color="text-sky-600">
              <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                Klik tombol biru di pojok kanan bawah untuk membuka <strong>TrashAudit-AI Assistant</strong>. Panel chat akan slide dari kanan.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  '"Ruangan paling bermasalah?"',
                  '"Prioritas tindakan hari ini?"',
                  '"Kapasitas gudang aman?"',
                  '"Tren kontaminasi minggu ini?"',
                ].map(q => (
                  <div key={q} className="bg-sky-50 border border-sky-200 rounded-xl px-3 py-2 text-sky-700 text-xs font-medium">
                    {q}
                  </div>
                ))}
              </div>
              <p className="text-slate-500 text-xs mt-3">Gunakan contoh pertanyaan di atas (tersedia sebagai quick chip) atau ketik pertanyaan sendiri. Klik di luar panel atau tombol ✕ untuk menutup.</p>
            </Section>
          </div>
        </PageWrapper>

        {/* ══════════════════════════════════════════════════════════════════
            HALAMAN 5 — PANDUAN KEPALA SEKOLAH & TIPS UMUM
        ══════════════════════════════════════════════════════════════════ */}
        <PageWrapper>
          <PageHeader color="from-amber-500 to-orange-600">
            <p className="text-amber-100 text-xs font-semibold uppercase tracking-widest mb-1">Bab 3 & 4</p>
            <h2 className="text-white font-black text-2xl">Panduan Kepala Sekolah & Tips Umum</h2>
            <p className="text-amber-100 text-sm mt-2">Executive summary, laporan keberlanjutan, dan panduan umum penggunaan sistem.</p>
          </PageHeader>

          <div className="p-8 print:p-10">
            <Section title="3.1 — Dashboard Kepala Sekolah" icon={Shield} color="text-amber-600">
              <p className="text-slate-600 text-sm mb-5 leading-relaxed">
                Setelah login sebagai <RoleBadge role="Kepala Sekolah" color="bg-amber-500/10 text-amber-700 border-amber-300" />, halaman
                <strong> Executive Summary</strong> menyajikan gambaran makro program pemilahan.
              </p>

              <div className="space-y-3 mb-5">
                {[
                  { title: 'KPI Makro', desc: 'Empat kartu utama: Total Sampah Dikelola (kg), Compliance Rate (%), Kontaminasi Rata-Rata, dan Jumlah Ruangan Aktif. Dilengkapi perbandingan vs periode sebelumnya.' },
                  { title: 'Grafik Komposisi & Tren', desc: 'Pilih rentang waktu (1 Bulan / 6 Bulan / 1 Tahun) dengan tombol toggle. Grafik area menunjukkan volume organik, anorganik, dan residu dari waktu ke waktu.' },
                  { title: 'Distribusi Komposisi (Pie Chart)', desc: 'Grafik lingkaran menunjukkan proporsi ketiga kategori sampah dalam periode yang dipilih.' },
                  { title: 'Grafik Kontaminasi', desc: 'Bar chart menampilkan tren penurunan kontaminasi per periode. Warna merah/kuning/hijau menunjukkan level bahaya.' },
                  { title: 'Peringkat Ruangan & Dampak Lingkungan', desc: 'Tabel top ruangan terbaik dan terburuk. Panel dampak lingkungan menampilkan estimasi CO₂ yang berhasil dikurangi dan setara pohon yang diselamatkan.' },
                ].map(item => (
                  <div key={item.title} className="flex gap-3">
                    <div className="w-1.5 bg-amber-400 rounded-full flex-shrink-0 my-1" />
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                      <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Step num={1} color="bg-amber-500" title="Pilih periode analisis"
                desc="Klik tombol '1 Bulan', '6 Bulan', atau '1 Tahun' di panel grafik utama. Semua chart akan update otomatis." />
              <Step num={2} color="bg-amber-500" title="Cetak laporan"
                desc="Klik tombol 'Cetak Laporan' di bagian atas dashboard untuk mencetak atau menyimpan sebagai PDF." />
              <Step num={3} color="bg-amber-500" title="Gunakan TrashAudit-AI Chatbot"
                desc="Klik tombol hijau di pojok kanan bawah untuk bertanya tentang data keberlanjutan, pencapaian Adiwiyata, atau dampak CO₂ program." />
            </Section>

            <Divider />

            <Section title="3.2 — Pertanyaan Populer Kepala Sekolah" icon={MessageCircle} color="text-amber-600">
              <div className="grid grid-cols-2 gap-3 mb-2">
                {[
                  '"Sudah hemat berapa pohon?"',
                  '"Siap Adiwiyata?"',
                  '"Dampak CO₂ program ini?"',
                  '"Komposisi sampah periode ini?"',
                ].map(q => (
                  <div key={q} className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-amber-700 text-xs font-medium">
                    {q}
                  </div>
                ))}
              </div>
            </Section>

            <Divider />

            <Section title="4.1 — Tips & Troubleshooting" icon={AlertTriangle} color="text-slate-600">
              <div className="space-y-3">
                {[
                  {
                    masalah: 'Kamera tidak bisa dibuka',
                    solusi: 'Periksa izin kamera di browser (ikon kunci / kamera di address bar). Refresh halaman dan izinkan akses kamera. Gunakan Chrome atau Edge versi terbaru.',
                    level: 'warning',
                  },
                  {
                    masalah: 'AI tidak bisa mendeteksi timbangan',
                    solusi: 'Perbaiki pencahayaan, dekatkan kamera, pastikan layar timbangan tidak terpantul cahaya. Jika tetap gagal, gunakan input manual — muncul otomatis setelah deteksi gagal.',
                    level: 'warning',
                  },
                  {
                    masalah: 'Muncul pesan "Ruangan sudah ada untuk hari ini"',
                    solusi: 'Kombinasi ruangan + warna tong tersebut sudah diinput hari ini. Tidak perlu input ulang. Lanjut ke tong / ruangan lain.',
                    level: 'info',
                  },
                  {
                    masalah: 'Data tidak tersimpan / error server',
                    solusi: 'Periksa koneksi internet. Coba ulangi scan. Jika error berlanjut, catat data secara manual dan hubungi administrator.',
                    level: 'error',
                  },
                  {
                    masalah: 'Halaman lambat atau tidak merespons',
                    solusi: 'Refresh halaman (F5). Pastikan koneksi Wi-Fi stabil. Hindari membuka banyak tab browser secara bersamaan.',
                    level: 'info',
                  },
                ].map(item => (
                  <div key={item.masalah} className={`border rounded-xl p-4 ${
                    item.level === 'error' ? 'bg-rose-50 border-rose-200' :
                    item.level === 'warning' ? 'bg-amber-50 border-amber-200' :
                    'bg-slate-50 border-slate-200'
                  }`}>
                    <p className={`font-semibold text-sm mb-1 ${
                      item.level === 'error' ? 'text-rose-700' :
                      item.level === 'warning' ? 'text-amber-700' :
                      'text-slate-700'
                    }`}>
                      ⚠ {item.masalah}
                    </p>
                    <p className="text-slate-600 text-xs leading-relaxed">→ {item.solusi}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Divider />

            {/* Footer */}
            <div className="text-center py-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                  <Leaf size={16} className="text-white" />
                </div>
                <span className="font-black text-slate-800">TrashAudit-AI</span>
              </div>
              <p className="text-slate-400 text-xs">User Manual v1.0.0 · LKS Nasional 2026</p>
              <p className="text-slate-400 text-xs mt-0.5">Sistem Manajemen Sampah Cerdas Berbasis AI untuk Sekolah</p>
            </div>
          </div>
        </PageWrapper>

      </div>
    </div>
  );
};

export default UserManualPage;
