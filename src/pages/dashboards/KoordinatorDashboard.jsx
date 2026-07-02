import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, BarChart2, BrainCircuit, TrendingUp, Users, Lightbulb, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import KoordinatorChatbot from '../../components/KoordinatorChatbot';

// ── Data Ruangan 201-215 ──────────────────────────────────────────────────────
const ROOM_DATA = [
  { room: '201', total_pcs: 58, contamination_pcs: 2,  trend: 'up' },
  { room: '202', total_pcs: 52, contamination_pcs: 2,  trend: 'up' },
  { room: '203', total_pcs: 61, contamination_pcs: 3,  trend: 'up' },
  { room: '204', total_pcs: 48, contamination_pcs: 4,  trend: 'up' },
  { room: '205', total_pcs: 65, contamination_pcs: 5,  trend: 'stable' },
  { room: '206', total_pcs: 50, contamination_pcs: 8,  trend: 'stable' },
  { room: '207', total_pcs: 45, contamination_pcs: 8,  trend: 'stable' },
  { room: '208', total_pcs: 42, contamination_pcs: 10, trend: 'down' },
  { room: '209', total_pcs: 38, contamination_pcs: 10, trend: 'down' },
  { room: '210', total_pcs: 55, contamination_pcs: 14, trend: 'down' },
  { room: '211', total_pcs: 40, contamination_pcs: 14, trend: 'down' },
  { room: '212', total_pcs: 35, contamination_pcs: 13, trend: 'down' },
  { room: '213', total_pcs: 44, contamination_pcs: 20, trend: 'down' },
  { room: '214', total_pcs: 32, contamination_pcs: 16, trend: 'down' },
  { room: '215', total_pcs: 28, contamination_pcs: 16, trend: 'down' },
].map(r => ({
  ...r,
  compliance:        Math.round(((r.total_pcs - r.contamination_pcs) / r.total_pcs) * 100),
  contamination_pct: parseFloat(((r.contamination_pcs / r.total_pcs) * 100).toFixed(1)),
})).sort((a, b) => b.compliance - a.compliance);

// ── Trend Chart ───────────────────────────────────────────────────────────────
const weeklyComplianceTrend = [
  { week: 'W1', 'Zona A': 91, 'Zona B': 83, 'Zona C': 62 },
  { week: 'W2', 'Zona A': 93, 'Zona B': 85, 'Zona C': 58 },
  { week: 'W3', 'Zona A': 92, 'Zona B': 82, 'Zona C': 55 },
  { week: 'W4', 'Zona A': 94, 'Zona B': 84, 'Zona C': 53 },
];
const monthlyComplianceTrend = [
  { month: 'Jan', 'Zona A': 88, 'Zona B': 79, 'Zona C': 58 },
  { month: 'Feb', 'Zona A': 90, 'Zona B': 81, 'Zona C': 57 },
  { month: 'Mar', 'Zona A': 91, 'Zona B': 82, 'Zona C': 56 },
  { month: 'Apr', 'Zona A': 92, 'Zona B': 83, 'Zona C': 55 },
  { month: 'Mei', 'Zona A': 93, 'Zona B': 84, 'Zona C': 54 },
  { month: 'Jun', 'Zona A': 94, 'Zona B': 84, 'Zona C': 53 },
];

// ── Rekomendasi AI ────────────────────────────────────────────────────────────
const aiRecommendations = [
  {
    id: 1,
    priority: 'high',
    title: 'Kontaminasi Tinggi — Ruang 215',
    description: 'Rasio kontaminasi 57.1% (16 dari 28 item). Pola dominan: sampah anorganik masuk tong residu.',
    action: 'Jadwalkan sesi sosialisasi ulang pemilahan. Pasang poster panduan di depan Ruang 215.',
    impact: 'Estimasi penurunan kontaminasi 25–30%',
    deadline: '3 hari',
  },
  {
    id: 2,
    priority: 'high',
    title: 'Kepatuhan Rendah — Ruang 214',
    description: 'Compliance 50% (16 dari 32 item terkontaminasi). Tren terus menurun 3 minggu terakhir.',
    action: 'Tindak lanjut langsung ke penanggung jawab Ruang 214. Evaluasi pola kesalahan pemilahan.',
    impact: 'Target: Kembali ke compliance ≥70% dalam 1 minggu',
    deadline: '2 hari',
  },
  {
    id: 3,
    priority: 'medium',
    title: 'Kapasitas Gudang 82%',
    description: 'Volume anorganik 120 kg siap dijual. Jadwal pickup: Kamis, 2 Juli 2026.',
    action: 'Konfirmasi jadwal dengan vendor H-2. Siapkan dokumen transaksi.',
    impact: 'Estimasi pendapatan: Rp 480.000',
    deadline: '3 hari',
  },
  {
    id: 4,
    priority: 'medium',
    title: 'Ruang 213 — Kontaminasi Meningkat',
    description: 'Kontaminasi 45.5% (20 dari 44 item). Perlu intervensi sebelum memburuk lebih lanjut.',
    action: 'Brief operator agar lebih teliti saat scan. Cek apakah label tong terbaca jelas.',
    impact: 'Estimasi penurunan kontaminasi 15–20%',
    deadline: '4 hari',
  },
  {
    id: 5,
    priority: 'low',
    title: 'Ruang 211 & 212 — Perlu Pemantauan',
    description: 'Compliance 63–65%, kontaminasi 35–37%. Masih di atas threshold kritis tapi tren menurun.',
    action: 'Tingkatkan frekuensi monitoring. Pasang pengingat visual di ruangan.',
    impact: 'Estimasi penurunan kontaminasi 10–15%',
    deadline: '1 minggu',
  },
];

// ── Zona config — derived stats dihitung di komponen dari ROOM_DATA aktual ────
const ZONES = [
  { name: 'Zona A', range: '201–205', rooms: ['201','202','203','204','205'], color: '#10B981' },
  { name: 'Zona B', range: '206–210', rooms: ['206','207','208','209','210'], color: '#3B82F6' },
  { name: 'Zona C', range: '211–215', rooms: ['211','212','213','214','215'], color: '#F43F5E' },
];

const KoordinatorDashboard = () => {
  const [trendPeriod, setTrendPeriod] = useState('weekly');
  const [doneRecs, setDoneRecs] = useState(new Set());
  const trendData = trendPeriod === 'weekly' ? weeklyComplianceTrend : monthlyComplianceTrend;

  const avgCompliance = Math.round(ROOM_DATA.reduce((s, r) => s + r.compliance, 0) / ROOM_DATA.length);
  const problemRooms  = ROOM_DATA.filter(r => r.compliance < 75).length;
  const totalPcs      = ROOM_DATA.reduce((s, r) => s + r.total_pcs, 0);

  // Zone stats derived dari ROOM_DATA aktual
  const zoneStats = ZONES.map(z => {
    const rooms = ROOM_DATA.filter(r => z.rooms.includes(r.room));
    return {
      ...z,
      avgCompliance: Math.round(rooms.reduce((s, r) => s + r.compliance, 0) / rooms.length),
      avgContam:     parseFloat((rooms.reduce((s, r) => s + r.contamination_pct, 0) / rooms.length).toFixed(1)),
      totalPcs:      rooms.reduce((s, r) => s + r.total_pcs, 0),
      contamPcs:     rooms.reduce((s, r) => s + r.contamination_pcs, 0),
    };
  });

  return (
    <div className="max-w-[1400px] mx-auto h-full pb-28 px-4 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-1 tracking-tight">Dashboard Koordinator P5</h1>
        <p className="text-slate-400 text-sm">Manajemen Taktis, Logistik & Rekomendasi AI</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Kepatuhan Rata-Rata</p>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <TrendingUp size={20} className="text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{avgCompliance}%</p>
          <p className="text-xs text-emerald-400 mt-1 font-semibold">↑ +3.2% vs minggu lalu</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Ruangan Bermasalah</p>
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
              <AlertTriangle size={20} className="text-rose-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{problemRooms}</p>
          <p className="text-xs text-rose-400 mt-1 font-semibold">Kontaminasi &gt;25% — perlu intervensi</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Ruangan Aktif</p>
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
              <Users size={20} className="text-violet-500" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">15/15</p>
          <p className="text-xs text-violet-500 mt-1 font-semibold">{totalPcs} pcs total · 100% aktif</p>
        </motion.div>
      </div>

      {/* Trend + Rekomendasi */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="xl:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="text-violet-500" size={22} />
                Tren Kepatuhan per Zona Ruangan
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Zona A: 201-205 · Zona B: 206-210 · Zona C: 211-215
              </p>
            </div>
            <div className="flex gap-2">
              {['weekly', 'monthly'].map(p => (
                <button
                  key={p}
                  onClick={() => setTrendPeriod(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    trendPeriod === p
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {p === 'weekly' ? '4 Minggu' : '6 Bulan'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis
                  dataKey={trendPeriod === 'weekly' ? 'week' : 'month'}
                  stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false}
                  domain={[45, 100]}
                />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#1e293b' }}
                  formatter={(v) => `${v}%`}
                />
                <Line type="monotone" dataKey="Zona A" stroke="#10B981" strokeWidth={3}
                  dot={{ r: 5, fill: '#ffffff', stroke: '#10B981', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                <Line type="monotone" dataKey="Zona B" stroke="#3B82F6" strokeWidth={3}
                  dot={{ r: 5, fill: '#ffffff', stroke: '#3B82F6', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                <Line type="monotone" dataKey="Zona C" stroke="#F43F5E" strokeWidth={3}
                  dot={{ r: 5, fill: '#ffffff', stroke: '#F43F5E', strokeWidth: 2 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex gap-5 mt-4 justify-center">
            {[['Zona A (201-205)', '#10B981'], ['Zona B (206-210)', '#3B82F6'], ['Zona C (211-215)', '#F43F5E']].map(([label, color]) => (
              <div key={label} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs text-slate-700">{label}</span>
              </div>
            ))}
          </div>

          {/* Zone stats — derived dari ROOM_DATA aktual */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            {zoneStats.map(z => (
              <div key={z.name} className="bg-slate-100 rounded-xl p-3 border border-slate-200">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: z.color }} />
                  <span className="text-xs font-bold text-slate-900">{z.name}</span>
                  <span className="text-[9px] text-slate-500 ml-auto">{z.range}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
                  <div>
                    <p className="text-slate-500">Compliance</p>
                    <p className="font-bold" style={{ color: z.color }}>{z.avgCompliance}%</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Kontam</p>
                    <p className={`font-bold ${z.avgContam > 25 ? 'text-rose-400' : z.avgContam > 10 ? 'text-amber-400' : 'text-emerald-400'}`}>{z.avgContam}%</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Total Pcs</p>
                    <p className="font-bold text-slate-700">{z.totalPcs}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Salah Tong</p>
                    <p className="font-bold text-rose-400">{z.contamPcs}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-1">
            <Lightbulb className="text-amber-400" size={22} />
            Rekomendasi AI
          </h3>
          <p className="text-xs text-slate-400 mb-4">Tindakan prioritas berdasarkan data kontaminasi</p>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {aiRecommendations.map(rec => {
              const isDone = doneRecs.has(rec.id);
              return (
                <div key={rec.id} className={`p-4 rounded-xl border transition-all ${
                  isDone                       ? 'bg-slate-50 border-slate-200 opacity-55' :
                  rec.priority === 'high'      ? 'bg-rose-500/5 border-rose-500/30' :
                  rec.priority === 'medium'    ? 'bg-amber-500/5 border-amber-500/30' :
                                                 'bg-blue-500/5 border-blue-500/30'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <h4 className={`font-bold text-sm ${
                      isDone                    ? 'text-slate-500 line-through' :
                      rec.priority === 'high'   ? 'text-rose-400' :
                      rec.priority === 'medium' ? 'text-amber-400' : 'text-blue-400'
                    }`}>{rec.title}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ml-2 flex-shrink-0 ${
                      isDone                    ? 'bg-emerald-500/20 text-emerald-400' :
                      rec.priority === 'high'   ? 'bg-rose-500/20 text-rose-400' :
                      rec.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                                                  'bg-blue-500/20 text-blue-400'
                    }`}>{isDone ? 'selesai' : rec.priority}</span>
                  </div>
                  <p className="text-slate-700 text-xs mb-3">{rec.description}</p>
                  <div className="bg-slate-50 rounded-lg p-2.5 mb-2">
                    <p className="text-emerald-400 text-xs font-semibold">✓ {rec.action}</p>
                    <p className="text-slate-500 text-[10px] mt-1">{rec.impact}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">Deadline: {rec.deadline}</span>
                    {isDone ? (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                        ✓ Selesai
                      </span>
                    ) : (
                      <button
                        onClick={() => setDoneRecs(prev => { const n = new Set(prev); n.add(rec.id); return n; })}
                        className="text-[10px] text-violet-600 hover:text-violet-800 font-semibold transition-colors"
                      >
                        Tandai Selesai →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Ranking + Gudang + AI Log */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Peringkat Kepatuhan */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="card p-6">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-1">
            <BarChart2 className="text-emerald-400" size={22} />
            Peringkat Kepatuhan Ruangan
          </h3>
          <p className="text-xs text-slate-400 mb-1">
            Compliance = (total pcs − kontaminasi) / total pcs × 100
          </p>
          <p className="text-[10px] text-slate-600 mb-4">
            Merah: kontaminasi &gt;25% · Kuning: 10-25% · Hijau: &lt;10%
          </p>

          <div className="space-y-1.5 max-h-[700px] overflow-y-auto pr-1">
            {ROOM_DATA.map((item, idx) => (
              <div
                key={item.room}
                className={`flex items-center gap-3 px-3 h-[52px] rounded-xl border transition-all ${
                  item.compliance >= 90 ? 'bg-emerald-500/6 border-emerald-500/20' :
                  item.compliance >= 75 ? 'bg-slate-50 border-slate-200' :
                                          'bg-rose-500/6 border-rose-500/20'
                }`}
              >
                {/* Rank badge */}
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                  item.compliance >= 90 ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/25' :
                  item.compliance >= 75 ? 'bg-slate-200 text-slate-600 border border-slate-300' :
                                          'bg-rose-500/15 text-rose-500 border border-rose-500/25'
                }`}>
                  {idx + 1}
                </div>

                {/* Room name + pcs */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 text-sm leading-none">Ruang {item.room}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[10px] text-slate-400">{item.total_pcs} pcs</span>
                    {item.trend === 'up'     && <span className="text-emerald-500 text-[10px] font-bold">↑</span>}
                    {item.trend === 'down'   && <span className="text-rose-500 text-[10px] font-bold">↓</span>}
                    {item.trend === 'stable' && <span className="text-slate-400 text-[10px]">→</span>}
                  </div>
                </div>

                {/* Compliance + kontam badge — single line */}
                <div className="flex-shrink-0 flex items-center gap-2">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                    item.contamination_pct <= 10  ? 'bg-emerald-500/15 text-emerald-600' :
                    item.contamination_pct <= 25  ? 'bg-amber-500/15 text-amber-600' :
                                                    'bg-rose-500/15 text-rose-500'
                  }`}>
                    {item.contamination_pct}%k
                  </span>
                  <div className={`font-bold text-sm tabular-nums w-[42px] text-right ${
                    item.compliance >= 90 ? 'text-emerald-600' :
                    item.compliance >= 75 ? 'text-slate-700' : 'text-rose-500'
                  }`}>
                    {item.compliance}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="space-y-6">
          {/* Progress Scan Harian */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card p-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-1">
              <Clock className="text-violet-500" size={22} />
              Progress Scan Harian
            </h3>
            <p className="text-xs text-slate-400 mb-4">Status scan operator hari ini — {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>

            {/* Summary bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm font-medium mb-2">
                <span className="text-slate-700">Ruangan Sudah Scan</span>
                <span className="text-slate-900">11 / 15 <span className="text-emerald-400">(73%)</span></span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all" style={{ width: '73%' }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">Selesai</p>
                <div className="space-y-1">
                  {['201','202','203','204','205','206','207','208','209','210','211'].map(r => (
                    <div key={r} className="flex items-center gap-1.5">
                      <CheckCircle2 size={10} className="text-emerald-400 flex-shrink-0" />
                      <span className="text-[10px] text-emerald-700">Ruang {r}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3">
                <p className="text-xs text-slate-400 mb-1">Menunggu</p>
                <div className="space-y-1">
                  {['212','213','214','215'].map(r => (
                    <div key={r} className="flex items-center gap-1.5">
                      <Clock size={10} className="text-amber-400 flex-shrink-0" />
                      <span className="text-[10px] text-amber-700">Ruang {r}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[9px] text-slate-600 mt-3">4 ruangan belum ada data</p>
              </div>
            </div>

            <div className="bg-slate-100 rounded-xl p-3 border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Operator Aktif Hari Ini</span>
                <div className="flex gap-1">
                  {['Bu Siti', 'Pak Budi'].map(op => (
                    <span key={op} className="text-[10px] bg-violet-500/20 text-violet-500 border border-violet-500/30 px-2 py-0.5 rounded-full font-semibold">{op}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Akurasi Deteksi AI */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="card p-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-1">
              <BrainCircuit className="text-violet-500" size={22} />
              Akurasi Deteksi AI
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Seberapa sering operator mengoreksi hasil deteksi AI (human-in-the-loop).
              Koreksi = operator override kategori sampah yang salah dideteksi.
            </p>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-20 h-20 flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="40" cy="40" r="36" stroke="#1e293b" strokeWidth="8" fill="none" />
                    <circle
                      cx="40" cy="40" r="36"
                      stroke="#10b981" strokeWidth="8" fill="none"
                      strokeDasharray={`${92 * 2.26} ${(100 - 92) * 2.26}`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-emerald-400 font-bold text-xl">92%</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-slate-900 font-bold mb-1">Akurasi Model Bulan Ini</h4>
                  <p className="text-sm text-slate-400">8% deteksi dikoreksi manual oleh operator</p>
                  <p className="text-xs text-slate-500 mt-2">Total: 1.247 deteksi · 100 koreksi manual</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200">
                {[
                  { label: 'Organik', pct: '95%', color: 'text-emerald-400' },
                  { label: 'Anorganik', pct: '91%', color: 'text-rose-400' },
                  { label: 'Residu', pct: '89%', color: 'text-amber-400' },
                ].map(c => (
                  <div key={c.label} className="text-center">
                    <div className={`text-lg font-black ${c.color}`}>{c.pct}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{c.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <KoordinatorChatbot />
    </div>
  );
};

export default KoordinatorDashboard;
