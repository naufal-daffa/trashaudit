import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ReferenceLine
} from 'recharts';
import {
  Target, Trophy, Scale, Printer, TrendingDown, AlertCircle,
  Download, Leaf, Calendar, X, FileText, TrendingUp, MapPin
} from 'lucide-react';
import EcoGreenChatbot from '../../components/EcoGreenChatbot';

// ── Data ruangan 201-215 ────────────────────────────────────────────────────
const ROOM_DATA = [
  { room: '201', total_pcs: 58, contamination_pcs: 2,  trend: 'up',     waste_kg: 53.7 },
  { room: '202', total_pcs: 52, contamination_pcs: 2,  trend: 'up',     waste_kg: 48.1 },
  { room: '203', total_pcs: 61, contamination_pcs: 3,  trend: 'up',     waste_kg: 56.4 },
  { room: '204', total_pcs: 48, contamination_pcs: 4,  trend: 'up',     waste_kg: 44.3 },
  { room: '205', total_pcs: 65, contamination_pcs: 5,  trend: 'stable', waste_kg: 60.1 },
  { room: '206', total_pcs: 50, contamination_pcs: 8,  trend: 'stable', waste_kg: 46.3 },
  { room: '207', total_pcs: 45, contamination_pcs: 8,  trend: 'stable', waste_kg: 41.6 },
  { room: '208', total_pcs: 42, contamination_pcs: 10, trend: 'down',   waste_kg: 38.9 },
  { room: '209', total_pcs: 38, contamination_pcs: 10, trend: 'down',   waste_kg: 35.1 },
  { room: '210', total_pcs: 55, contamination_pcs: 14, trend: 'down',   waste_kg: 50.9 },
  { room: '211', total_pcs: 40, contamination_pcs: 14, trend: 'down',   waste_kg: 37.0 },
  { room: '212', total_pcs: 35, contamination_pcs: 13, trend: 'down',   waste_kg: 32.4 },
  { room: '213', total_pcs: 44, contamination_pcs: 20, trend: 'down',   waste_kg: 40.7 },
  { room: '214', total_pcs: 32, contamination_pcs: 16, trend: 'down',   waste_kg: 29.6 },
  { room: '215', total_pcs: 28, contamination_pcs: 16, trend: 'down',   waste_kg: 25.9 },
].map(r => ({
  ...r,
  compliance:        Math.round(((r.total_pcs - r.contamination_pcs) / r.total_pcs) * 100),
  contamination_pct: parseFloat(((r.contamination_pcs / r.total_pcs) * 100).toFixed(1)),
})).sort((a, b) => b.compliance - a.compliance);

// ── Dataset per periode ───────────────────────────────────────────────────────
// 1 Tahun — per bulan (Jul 2025 – Jun 2026)
const yearlyData = [
  { period: 'Jul', organik: 180, anorganik: 140, residu: 380, contamination: 58, rooms_active: 8,  compliance: 74 },
  { period: 'Agu', organik: 200, anorganik: 155, residu: 360, contamination: 52, rooms_active: 8,  compliance: 77 },
  { period: 'Sep', organik: 220, anorganik: 165, residu: 345, contamination: 48, rooms_active: 9,  compliance: 80 },
  { period: 'Okt', organik: 230, anorganik: 172, residu: 335, contamination: 50, rooms_active: 9,  compliance: 79 },
  { period: 'Nov', organik: 238, anorganik: 176, residu: 328, contamination: 47, rooms_active: 9,  compliance: 81 },
  { period: 'Des', organik: 242, anorganik: 178, residu: 325, contamination: 46, rooms_active: 10, compliance: 81 },
  { period: 'Jan', organik: 245, anorganik: 180, residu: 320, contamination: 45, rooms_active: 10, compliance: 82 },
  { period: 'Feb', organik: 268, anorganik: 195, residu: 295, contamination: 38, rooms_active: 10, compliance: 85 },
  { period: 'Mar', organik: 290, anorganik: 220, residu: 270, contamination: 32, rooms_active: 10, compliance: 88 },
  { period: 'Apr', organik: 315, anorganik: 245, residu: 240, contamination: 28, rooms_active: 10, compliance: 90 },
  { period: 'Mei', organik: 340, anorganik: 280, residu: 210, contamination: 22, rooms_active: 10, compliance: 92 },
  { period: 'Jun', organik: 365, anorganik: 310, residu: 185, contamination: 18, rooms_active: 10, compliance: 94 },
];

// 6 Bulan — Jan-Jun 2026
const sixMonthData = yearlyData.slice(6);

// 1 Bulan — per minggu (Jun 2026)
const oneMonthData = [
  { period: 'Mg 1', organik: 82, anorganik: 70, residu: 52, contamination: 6, rooms_active: 10, compliance: 90 },
  { period: 'Mg 2', organik: 88, anorganik: 76, residu: 47, contamination: 5, rooms_active: 10, compliance: 92 },
  { period: 'Mg 3', organik: 94, anorganik: 80, residu: 44, contamination: 4, rooms_active: 10, compliance: 93 },
  { period: 'Mg 4', organik: 101, anorganik: 84, residu: 42, contamination: 3, rooms_active: 10, compliance: 95 },
];

// Minggu Ini — per hari
const thisWeekData = [
  { period: 'Sen', organik: 58, anorganik: 48, residu: 28, contamination: 3, rooms_active: 10, compliance: 92 },
  { period: 'Sel', organik: 62, anorganik: 52, residu: 25, contamination: 2, rooms_active: 10, compliance: 94 },
  { period: 'Rab', organik: 55, anorganik: 45, residu: 30, contamination: 4, rooms_active: 10, compliance: 90 },
  { period: 'Kam', organik: 68, anorganik: 56, residu: 22, contamination: 2, rooms_active: 10, compliance: 95 },
  { period: 'Jum', organik: 60, anorganik: 50, residu: 26, contamination: 3, rooms_active: 10, compliance: 93 },
];

const PERIOD_MAP = {
  '1year':    { data: yearlyData,    label: '1 Tahun'   },
  '6month':   { data: sixMonthData,  label: '6 Bulan'   },
  '1month':   { data: oneMonthData,  label: '1 Bulan'   },
  'thisweek': { data: thisWeekData,  label: 'Minggu Ini' },
};

// ── Contamination threshold helper ────────────────────────────────────────────
const contaminColor = (pct) =>
  pct <= 10 ? 'text-emerald-400' : pct <= 25 ? 'text-amber-400' : 'text-rose-400';
const contaminBg = (pct) =>
  pct <= 10 ? 'bg-emerald-500/15 border-emerald-500/30'
            : pct <= 25 ? 'bg-amber-500/15 border-amber-500/30'
            : 'bg-rose-500/15 border-rose-500/30';

// ── Carbon Drawer (slide in from right) ──────────────────────────────────────
const CarbonDrawer = ({ isOpen, onClose, totalWaste, totalOrganik, totalAnorganik, totalResidu, periodLabel, avgCompliance }) => {
  if (!isOpen) return null;
  const co2Total       = parseFloat((totalWaste * 0.00165).toFixed(2));
  const treesSaved     = Math.round(co2Total * 42);
  const carDays        = Math.round(co2Total * 430);
  const TARGET         = 90;
  const complianceNum  = parseFloat(avgCompliance);
  const complianceGap  = parseFloat((TARGET - complianceNum).toFixed(1));
  const missedWaste    = totalWaste * Math.max(0, complianceGap) / 100;
  const missedCO2      = parseFloat((missedWaste * 0.00165).toFixed(3));
  const treesNeeded    = Math.ceil(missedCO2 * 42);
  const targetMet      = complianceGap <= 0;

  const cats = [
    { label: 'Organik',   kg: totalOrganik,   factor: 0.0008, color: 'emerald' },
    { label: 'Anorganik', kg: totalAnorganik, factor: 0.003,  color: 'rose'    },
    { label: 'Residu',    kg: totalResidu,    factor: 0.0005, color: 'amber'   },
  ];
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="fixed right-0 top-0 bottom-0 z-50 w-72 sm:w-80 bg-white border-l border-slate-200 shadow-2xl overflow-y-auto"
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <Leaf size={16} className="text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Jejak Karbon</h3>
                <p className="text-[10px] text-slate-400">{periodLabel}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors p-1">
              <X size={16} />
            </button>
          </div>

          {/* CO₂ utama */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 mb-3 text-center">
            <p className="text-4xl font-black text-emerald-500">{co2Total}</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">Ton CO₂ Direduksi</p>
            <p className="text-[10px] text-slate-500 mt-1">compliance rata-rata: {complianceNum}%</p>
          </div>

          {/* Pohon setara & hari tanpa mobil */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3 text-center">
              <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider mb-1">Sudah Setara</p>
              <p className="text-xl font-black text-emerald-500">{treesSaved.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">pohon ditanam</p>
            </div>
            <div className="bg-slate-100 rounded-xl p-3 text-center border border-slate-200">
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">Setara Juga</p>
              <p className="text-xl font-black text-violet-500">{carDays.toLocaleString()}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">hari tanpa mobil</p>
            </div>
          </div>

          {/* Pohon kompensasi — jika belum capai target */}
          {targetMet ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 mb-4 flex items-center gap-3">
              <div className="text-2xl">🌳</div>
              <div>
                <p className="text-emerald-700 font-bold text-sm">Target Tercapai!</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Compliance {complianceNum}% ≥ 90% — tidak perlu kompensasi penanaman pohon tambahan.</p>
              </div>
            </div>
          ) : (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 mb-4">
              <p className="text-[9px] text-rose-500 font-bold uppercase tracking-wider mb-2">Kompensasi Diperlukan</p>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-2xl font-black text-rose-500">{treesNeeded.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500">pohon perlu ditanam</p>
                </div>
                <div className="text-3xl">🌳</div>
              </div>
              <div className="bg-white rounded-lg p-2.5 border border-rose-200 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">Gap compliance</span>
                  <span className="font-bold text-rose-500">{complianceGap}% di bawah target</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">Sampah belum optimal</span>
                  <span className="font-bold text-slate-700">{missedWaste.toFixed(0)} kg</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500">CO₂ yang terlewat</span>
                  <span className="font-bold text-slate-700">{missedCO2} Ton</span>
                </div>
              </div>
              <p className="text-[9px] text-slate-400 mt-2 text-center">
                Tingkatkan compliance ke 90% — atau tanam {treesNeeded} pohon untuk kompensasi.
              </p>
            </div>
          )}

          {/* Per Kategori */}
          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-2">Per Kategori</p>
          <div className="space-y-1.5">
            {cats.map(({ label, kg, factor, color }) => (
              <div key={label} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-xs text-slate-700">{label}</span>
                <div className="text-right">
                  <span className={`text-xs font-bold text-${color}-500`}>{(kg * factor).toFixed(3)} Ton CO₂</span>
                  <div className="text-[10px] text-slate-500">{kg.toLocaleString()} kg</div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[9px] text-slate-400 mt-3 text-center leading-relaxed">
            Faktor: Organik 0.8 · Anorganik 3.0 · Residu 0.5 kg CO₂e/kg
          </p>
        </div>
      </motion.div>
    </>
  );
};

// ── Adiwiyata Report Modal ────────────────────────────────────────────────────
const AdiwiyataModal = ({ isOpen, onClose, avgCompliance, totalWaste, wasteReduction, periodLabel }) => {
  if (!isOpen) return null;
  const compliancePct = parseFloat(avgCompliance);
  const reductionPct  = parseFloat(wasteReduction);
  const criteria = [
    { label: 'Compliance Pemilahan',    value: `${avgCompliance}%`,            target: '≥ 90%', met: compliancePct >= 90 },
    { label: 'Reduksi Sampah ke TPA',   value: `${wasteReduction}%`,           target: '≥ 30%', met: reductionPct >= 30  },
    { label: 'Partisipasi Ruangan',      value: '15 / 15',                      target: '15/15', met: true                },
    { label: 'Total Sampah Terkelola',   value: `${(totalWaste/1000).toFixed(2)} Ton`, target: '> 1 Ton', met: totalWaste > 1000 },
  ];
  const metCount = criteria.filter(c => c.met).length;
  const score    = Math.round((metCount / criteria.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative card p-6 w-full max-w-sm z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 transition-colors">
          <X size={18} />
        </button>

        <div className="text-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
            <Trophy size={26} className="text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Laporan Adiwiyata</h3>
          <p className="text-xs text-slate-400">{periodLabel}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-2xl p-4 mb-4 text-center">
          <p className="text-5xl font-black text-emerald-400">{score}</p>
          <p className="text-sm font-bold text-slate-900 mt-0.5">Skor Adiwiyata</p>
          <p className="text-xs text-slate-400">{metCount} dari {criteria.length} kriteria terpenuhi</p>
        </div>

        <div className="space-y-2 mb-5">
          {criteria.map(({ label, value, target, met }) => (
            <div key={label} className="flex items-center justify-between p-3 bg-slate-100 rounded-xl border border-slate-200">
              <div className="min-w-0 pr-2">
                <p className="text-xs text-slate-900 font-medium truncate">{label}</p>
                <p className="text-[10px] text-slate-500">Target: {target}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`font-bold text-sm ${met ? 'text-emerald-400' : 'text-amber-400'}`}>{value}</p>
                <p className={`text-[10px] font-semibold ${met ? 'text-emerald-500' : 'text-amber-500'}`}>{met ? '✓ Terpenuhi' : '○ Belum'}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => { onClose(); setTimeout(() => window.print(), 300); }}
          className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
        >
          <Printer size={15} /> Cetak Laporan
        </button>
      </motion.div>
    </div>
  );
};

// ── Summary Report Modal ──────────────────────────────────────────────────────
const ZONES_SUMMARY = [
  { name: 'Zona A', rooms: ['201','202','203','204','205'], color: '#10B981' },
  { name: 'Zona B', rooms: ['206','207','208','209','210'], color: '#3B82F6' },
  { name: 'Zona C', rooms: ['211','212','213','214','215'], color: '#F59E0B' },
];

const SummaryModal = ({ isOpen, onClose, avgCompliance, lajuPeningkatan, proyeksiCapaiTarget, roomsCapaiTarget, totalWaste, periodLabel, categoryComposition }) => {
  if (!isOpen) return null;
  const co2          = (totalWaste * 0.00165).toFixed(2);
  const treesSaved   = Math.round(parseFloat(co2) * 42);
  const complianceOk = parseFloat(avgCompliance) >= 90;

  const zoneStats = ZONES_SUMMARY.map(z => {
    const rooms = ROOM_DATA.filter(r => z.rooms.includes(r.room));
    const avgC  = (rooms.reduce((s, r) => s + r.compliance, 0) / rooms.length).toFixed(1);
    const avgKt = (rooms.reduce((s, r) => s + r.contamination_pct, 0) / rooms.length).toFixed(1);
    return { ...z, avgC, avgKt };
  });

  const topRooms    = ROOM_DATA.slice(0, 5);
  const bottomRooms = [...ROOM_DATA].sort((a, b) => b.contamination_pct - a.contamination_pct).slice(0, 5);

  const adiwiyataScore = Math.round(
    [complianceOk, roomsCapaiTarget >= 12, true, totalWaste > 1000]
      .filter(Boolean).length / 4 * 100
  );
  const adiwiyataLabel = adiwiyataScore >= 75 ? 'Siap Adiwiyata' : adiwiyataScore >= 50 ? 'Dalam Proses' : 'Perlu Peningkatan';
  const adiwiyataColor = adiwiyataScore >= 75 ? 'text-emerald-500' : adiwiyataScore >= 50 ? 'text-amber-500' : 'text-rose-500';
  const adiwiyataBadge = adiwiyataScore >= 75 ? 'bg-emerald-100 text-emerald-700' : adiwiyataScore >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 py-8 overflow-y-auto"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={e => e.stopPropagation()}
        className="relative bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden z-10"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-500 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <FileText size={18} className="text-white" />
            </div>
            <div>
              <p className="text-amber-100 text-xs font-semibold uppercase tracking-wider">Ringkasan Eksekutif</p>
              <h2 className="text-white font-black text-lg leading-tight">Laporan Pengelolaan Sampah</h2>
              <p className="text-amber-100 text-xs mt-0.5">Periode: {periodLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { onClose(); setTimeout(() => window.print(), 300); }}
              className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Printer size={12} /> Cetak
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* KPI — 2x2 grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Sampah',      value: `${(totalWaste/1000).toFixed(2)}`, unit: 'Ton',   border: 'border-blue-200',    bg: 'bg-blue-50',    num: 'text-blue-600'    },
              { label: 'Compliance Rate',   value: `${avgCompliance}`,                unit: '%',     border: 'border-emerald-200', bg: 'bg-emerald-50', num: 'text-emerald-600' },
              { label: 'Capai Target',      value: `${roomsCapaiTarget}/15`,          unit: 'ruang', border: 'border-violet-200',  bg: 'bg-violet-50',  num: 'text-violet-600'  },
              { label: 'Reduksi CO₂',       value: co2,                               unit: 'Ton',   border: 'border-teal-200',    bg: 'bg-teal-50',    num: 'text-teal-600'    },
            ].map(k => (
              <div key={k.label} className={`border ${k.border} ${k.bg} rounded-xl p-3 text-center`}>
                <div className={`text-xl font-black ${k.num}`}>{k.value}</div>
                <div className="text-xs text-slate-500 font-semibold">{k.unit}</div>
                <div className="text-xs text-slate-400 mt-0.5">{k.label}</div>
              </div>
            ))}
          </div>

          {/* Compliance + Zona */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={14} className="text-emerald-500" />
                <span className="font-bold text-slate-800 text-sm">Tren Compliance</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: 'Compliance Saat Ini', value: `${avgCompliance}%`, cls: complianceOk ? 'text-emerald-600' : 'text-amber-600' },
                  { label: 'Laju per Periode',    value: `+${lajuPeningkatan}%`, cls: 'text-blue-600' },
                  { label: 'Target Adiwiyata',    value: '90%',                cls: 'text-slate-600' },
                  { label: 'Proyeksi Capai',      value: proyeksiCapaiTarget,  cls: 'text-violet-600' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-slate-500 text-xs">{s.label}</span>
                    <span className={`font-bold text-sm ${s.cls}`}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={14} className="text-blue-500" />
                <span className="font-bold text-slate-800 text-sm">Performa per Zona</span>
              </div>
              <div className="space-y-3">
                {zoneStats.map(z => (
                  <div key={z.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z.color }} />
                        <span className="text-xs font-semibold text-slate-700">{z.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-800">{z.avgC}%</span>
                        <span className="text-rose-400">{z.avgKt}% kontam</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${z.avgC}%`, backgroundColor: z.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top 5 + 5 bermasalah */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4">
              <p className="font-bold text-emerald-800 text-sm mb-2.5 flex items-center gap-1.5">
                <Trophy size={14} className="text-emerald-500" /> Top 5 Ruangan
              </p>
              {topRooms.map((r, i) => (
                <div key={r.room} className="flex items-center justify-between py-1.5 border-b border-emerald-100 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-emerald-500 font-bold w-5">#{i+1}</span>
                    <span className="text-sm text-slate-700 font-medium">Ruang {r.room}</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">{r.compliance}%</span>
                </div>
              ))}
            </div>

            <div className="border border-rose-200 bg-rose-50/40 rounded-xl p-4">
              <p className="font-bold text-rose-800 text-sm mb-2.5 flex items-center gap-1.5">
                <AlertCircle size={14} className="text-rose-500" /> 5 Perlu Perhatian
              </p>
              {bottomRooms.map((r, i) => (
                <div key={r.room} className="flex items-center justify-between py-1.5 border-b border-rose-100 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-400 font-bold w-5">#{i+1}</span>
                    <span className="text-sm text-slate-700 font-medium">Ruang {r.room}</span>
                  </div>
                  <span className="text-sm font-bold text-rose-500">{r.contamination_pct}% kontam</span>
                </div>
              ))}
            </div>
          </div>

          {/* Komposisi + Adiwiyata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="border border-slate-200 rounded-xl p-4">
              <p className="font-bold text-slate-800 text-sm mb-3">Komposisi Sampah</p>
              <div className="space-y-2.5">
                {categoryComposition.map(c => (
                  <div key={c.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="text-sm text-slate-700">{c.name}</span>
                      </div>
                      <span className="text-sm font-bold text-slate-800">{c.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${c.pct}%`, backgroundColor: c.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center text-center">
              <p className="font-bold text-slate-800 text-sm mb-3">Skor Adiwiyata</p>
              <p className={`text-5xl font-black mb-1 ${adiwiyataColor}`}>{adiwiyataScore}</p>
              <p className="text-xs text-slate-400 mb-2">dari 100 poin</p>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${adiwiyataBadge}`}>
                {adiwiyataLabel}
              </span>
              <div className="mt-4 pt-4 border-t border-slate-100 w-full space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">CO₂ direduksi</span>
                  <span className="font-bold text-teal-600">{co2} Ton</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Setara pohon</span>
                  <span className="font-bold text-emerald-600">{treesSaved.toLocaleString()} pohon</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const KepsekDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('6month');
  const [showCarbonDrawer, setShowCarbonDrawer] = useState(false);
  const [showAdiwiyataModal, setShowAdiwiyataModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const chartData = useMemo(() => PERIOD_MAP[selectedPeriod].data, [selectedPeriod]);

  // KPI — recalculate from active period
  const totalWaste       = useMemo(() => chartData.reduce((s, m) => s + m.organik + m.anorganik + m.residu, 0), [chartData]);
  const totalContam      = useMemo(() => chartData.reduce((s, m) => s + m.contamination, 0), [chartData]);
  const avgCompliance    = useMemo(() => (chartData.reduce((s, m) => s + m.compliance, 0) / chartData.length).toFixed(1), [chartData]);
  const firstResidu      = chartData[0]?.residu ?? 0;
  const lastResidu       = chartData[chartData.length - 1]?.residu ?? 0;
  const wasteReduction   = firstResidu > 0 ? ((firstResidu - lastResidu) / firstResidu * 100).toFixed(1) : '0.0';

  // Derived / processed metrics
  const lajuPeningkatan = useMemo(() => {
    if (chartData.length < 2) return '0.0';
    const first = chartData[0]?.compliance ?? 0;
    const last  = chartData[chartData.length - 1]?.compliance ?? 0;
    return ((last - first) / (chartData.length - 1)).toFixed(1);
  }, [chartData]);

  const roomsCapaiTarget = ROOM_DATA.filter(r => r.compliance >= 90).length;

  const proyeksiCapaiTarget = useMemo(() => {
    const cur  = parseFloat(avgCompliance);
    const laju = parseFloat(lajuPeningkatan);
    if (cur >= 90) return 'Sudah tercapai ✓';
    if (laju <= 0) return 'Tren menurun';
    return `~${Math.ceil((90 - cur) / laju)} periode lagi`;
  }, [avgCompliance, lajuPeningkatan]);

  // Pie chart — dynamic
  const totalOrganik    = useMemo(() => chartData.reduce((s, m) => s + m.organik, 0), [chartData]);
  const totalAnorganik  = useMemo(() => chartData.reduce((s, m) => s + m.anorganik, 0), [chartData]);
  const totalResidu     = useMemo(() => chartData.reduce((s, m) => s + m.residu, 0), [chartData]);
  const grandTotal      = totalOrganik + totalAnorganik + totalResidu;

  const categoryComposition = [
    { name: 'Organik',    value: totalOrganik,   color: '#10b981', pct: grandTotal ? Math.round(totalOrganik   / grandTotal * 100) : 0 },
    { name: 'Anorganik',  value: totalAnorganik, color: '#f43f5e', pct: grandTotal ? Math.round(totalAnorganik / grandTotal * 100) : 0 },
    { name: 'Residu',     value: totalResidu,    color: '#f59e0b', pct: grandTotal ? Math.round(totalResidu    / grandTotal * 100) : 0 },
  ];


  const periodLabel = PERIOD_MAP[selectedPeriod].label;

  return (
    <div className="max-w-[1400px] mx-auto h-full pb-24 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Executive Summary Dashboard</h1>
          <p className="text-slate-400 text-sm">Monitoring strategis pengelolaan sampah sekolah</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => window.print()}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-semibold rounded-xl transition-all flex items-center gap-2 text-sm active:scale-95"
          >
            <Download size={15} /> Export PDF
          </button>
          <button
            onClick={() => setShowSummaryModal(true)}
            className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl transition-all flex items-center gap-2 text-sm active:scale-95"
          >
            <FileText size={15} /> Ringkasan
          </button>
          <button
            onClick={() => setShowAdiwiyataModal(true)}
            className="px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all active:scale-95 flex items-center gap-2 text-sm"
          >
            <Printer size={15} /> Adiwiyata
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="mb-6 flex items-center gap-3 flex-wrap">
        <span className="text-slate-400 text-sm font-semibold">Periode:</span>
        {Object.entries(PERIOD_MAP).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setSelectedPeriod(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              selectedPeriod === key
                ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/30'
                : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Total Sampah Terkelola</p>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
              <Scale size={20} className="text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{(totalWaste / 1000).toFixed(2)} Ton</p>
          <p className="text-xs text-slate-500 mt-1">{periodLabel}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Compliance Rate</p>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Target size={20} className="text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{avgCompliance}%</p>
          <p className="text-xs text-emerald-400 mt-1 font-semibold">Target Adiwiyata: 90%</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Ruang Capai Target</p>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <TrendingDown size={20} className="text-amber-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{roomsCapaiTarget}<span className="text-lg text-slate-500">/{ROOM_DATA.length}</span></p>
          <p className="text-xs text-amber-400 mt-1 font-semibold">Compliance ≥90% · Proyeksi: {proyeksiCapaiTarget}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          onClick={() => setShowCarbonDrawer(true)}
          className="card p-5 cursor-pointer hover:border-emerald-500/40 transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Reduksi Karbon</p>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Leaf size={20} className="text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{(totalWaste * 0.00165).toFixed(2)} Ton</p>
          <p className="text-xs text-emerald-400 mt-1 font-semibold">CO₂ direduksi · <span className="opacity-60">klik detail →</span></p>
        </motion.div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 lg:col-span-2">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Tren Volume Sampah</h3>
              <p className="text-sm text-slate-400">Volume per kategori — {periodLabel}</p>
            </div>
            <div className="flex gap-3">
              {[['Organik', '#10b981'], ['Anorganik', '#f43f5e'], ['Residu', '#f59e0b']].map(([n, c]) => (
                <div key={n} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                  <span className="text-xs text-slate-700">{n}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="period" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#1e293b' }}
                  formatter={(v) => `${v} kg`}
                />
                <Area type="monotone" dataKey="organik"   stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.5} />
                <Area type="monotone" dataKey="anorganik" stackId="1" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.5} />
                <Area type="monotone" dataKey="residu"    stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Pie Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-1">Komposisi Sampah</h3>
          <p className="text-sm text-slate-400 mb-3">{periodLabel}</p>
          {/* Donut kecil — label dilepas, cukup legend di bawah */}
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryComposition}
                  cx="50%" cy="50%"
                  innerRadius={38} outerRadius={58}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryComposition.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  formatter={(v, name) => [`${v.toLocaleString()} kg`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-3">
            {categoryComposition.map(cat => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-sm text-slate-700">{cat.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-900">{cat.value.toLocaleString()} kg</span>
                  <span className="text-xs text-slate-500 ml-2">({cat.pct}%)</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top 5 + 5 Bermasalah — symmetric side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        {/* Top 5 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-5 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
              <Trophy size={18} className="text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Top 5 Ruangan</h3>
              <p className="text-xs text-slate-400">Compliance tertinggi periode ini</p>
            </div>
          </div>

          <div className="space-y-2 flex-1">
            {ROOM_DATA.slice(0, 5).map((room, idx) => (
              <div key={room.room} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 hover:border-emerald-500/30 transition-colors">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 font-semibold text-sm">Ruang {room.room}</p>
                  <p className="text-[10px] text-slate-500">{room.waste_kg} kg · {room.total_pcs} pcs</p>
                </div>
                <span className={`text-xs flex-shrink-0 ${room.trend === 'up' ? 'text-emerald-400' : room.trend === 'down' ? 'text-rose-400' : 'text-slate-400'}`}>
                  {room.trend === 'up' ? '↑' : room.trend === 'down' ? '↓' : '→'}
                </span>
                <div className="text-right flex-shrink-0 w-20">
                  <div className="text-sm font-black text-emerald-400">{room.compliance}%</div>
                  <div className="text-[10px] text-emerald-700 font-semibold">{room.contamination_pct}% kontam</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-emerald-500/8 border border-emerald-500/20 rounded-xl">
            <p className="text-xs text-emerald-400 font-semibold text-center">
              Rata-rata compliance: {Math.round(ROOM_DATA.slice(0,5).reduce((s, r) => s + r.compliance, 0) / 5)}%
            </p>
          </div>
        </motion.div>

        {/* 5 Terburuk */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="card p-5 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
              <AlertCircle size={18} className="text-rose-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">5 Ruangan Bermasalah</h3>
              <p className="text-xs text-slate-400">Kontaminasi tertinggi — perlu intervensi</p>
            </div>
          </div>

          <div className="space-y-2 flex-1">
            {[...ROOM_DATA].sort((a, b) => b.contamination_pct - a.contamination_pct).slice(0, 5).map((room, idx) => (
              <div key={room.room} className="p-3 rounded-xl border border-rose-500/20 bg-slate-50 hover:border-rose-500/40 transition-colors">
                <div className="flex items-center gap-3 mb-1.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 font-semibold text-sm">Ruang {room.room}</p>
                    <p className="text-[10px] text-slate-500">{room.total_pcs} pcs · {room.contamination_pcs} salah tong</p>
                  </div>
                  <div className="text-right flex-shrink-0 w-20">
                    <div className={`text-sm font-black ${contaminColor(room.contamination_pct)}`}>{room.contamination_pct}%</div>
                    <div className="text-[10px] text-slate-500 font-semibold">{room.compliance}% comply</div>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${room.contamination_pct > 40 ? 'bg-rose-500' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(room.contamination_pct, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-rose-500/8 border border-rose-500/20 rounded-xl">
            <p className="text-xs text-rose-400 font-semibold text-center">
              {ROOM_DATA.filter(r => r.contamination_pct > 25).length} ruangan melebihi ambang batas 25%
            </p>
          </div>
        </motion.div>
      </div>

      {/* Tren Kontaminasi + Compliance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Tren Kontaminasi</h3>
          <p className="text-sm text-slate-400 mb-5">Jumlah item kontaminasi — {periodLabel}</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="period" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#1e293b' }}
                />
                <Bar dataKey="contamination" name="Kontaminasi (pcs)" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
            <p className="text-emerald-400 text-sm font-semibold">
              ✓ Total kontaminasi: {totalContam} item ({periodLabel})
            </p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="card p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Compliance Progress</h3>
          <p className="text-sm text-slate-400 mb-5">Tingkat kepatuhan pemilahan (%) — {periodLabel}</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="period" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} tickLine={false} axisLine={false} domain={[45, 100]} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px' }}
                  itemStyle={{ color: '#1e293b' }}
                  formatter={(v) => `${v}%`}
                />
                <ReferenceLine
                  y={90} stroke="#10b981" strokeDasharray="5 3" strokeOpacity={0.55}
                  label={{ value: 'Target 90%', fill: '#10b981', fontSize: 10, position: 'insideTopLeft' }}
                />
                <Line
                  type="monotone" dataKey="compliance" name="Compliance"
                  stroke="#10b981" strokeWidth={3}
                  dot={{ r: 5, fill: '#ffffff', stroke: '#10b981', strokeWidth: 2 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center">
              <p className="text-[10px] text-slate-400 mb-0.5">Target Adiwiyata</p>
              <p className="text-sm font-black text-blue-400">90%</p>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
              <p className="text-[10px] text-slate-400 mb-0.5">Laju / Periode</p>
              <p className="text-sm font-black text-emerald-400">+{lajuPeningkatan}%</p>
            </div>
            <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-center">
              <p className="text-[10px] text-slate-400 mb-0.5">Proyeksi Capai</p>
              <p className="text-sm font-black text-slate-900">{proyeksiCapaiTarget}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Ruangan ranking lengkap */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card p-6 mt-6">
        <div className="flex items-center gap-3 mb-4">
          <Calendar size={20} className="text-slate-400" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">Ranking Semua Ruangan</h3>
            <p className="text-xs text-slate-400">Kontaminasi % = pcs salah tong / total pcs × 100</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[11px] text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="text-left pb-3 font-semibold">Rank</th>
                <th className="text-left pb-3 font-semibold">Ruangan</th>
                <th className="text-right pb-3 font-semibold">Total Pcs</th>
                <th className="text-right pb-3 font-semibold">Kontaminasi Pcs</th>
                <th className="text-right pb-3 font-semibold">Kontaminasi %</th>
                <th className="text-right pb-3 font-semibold">Compliance</th>
                <th className="text-center pb-3 font-semibold">Tren</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ROOM_DATA.map((r, idx) => (
                <tr key={r.room} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 text-slate-400 font-mono">#{idx + 1}</td>
                  <td className="py-3 font-semibold text-slate-900">Ruang {r.room}</td>
                  <td className="py-3 text-right text-slate-700">{r.total_pcs}</td>
                  <td className="py-3 text-right text-slate-700">{r.contamination_pcs}</td>
                  <td className="py-3 text-right">
                    <span className={`font-bold ${contaminColor(r.contamination_pct)}`}>
                      {r.contamination_pct}%
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className={`font-black text-base ${r.compliance >= 90 ? 'text-emerald-400' : r.compliance >= 75 ? 'text-slate-900' : 'text-rose-400'}`}>
                      {r.compliance}%
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    {r.trend === 'up'     && <span className="text-emerald-400 font-bold">↑</span>}
                    {r.trend === 'down'   && <span className="text-rose-400 font-bold">↓</span>}
                    {r.trend === 'stable' && <span className="text-slate-400 font-bold">→</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <EcoGreenChatbot />

      <CarbonDrawer
        isOpen={showCarbonDrawer}
        onClose={() => setShowCarbonDrawer(false)}
        totalWaste={totalWaste}
        totalOrganik={totalOrganik}
        totalAnorganik={totalAnorganik}
        totalResidu={totalResidu}
        periodLabel={periodLabel}
        avgCompliance={avgCompliance}
      />
      <AdiwiyataModal
        isOpen={showAdiwiyataModal}
        onClose={() => setShowAdiwiyataModal(false)}
        avgCompliance={avgCompliance}
        totalWaste={totalWaste}
        wasteReduction={wasteReduction}
        periodLabel={periodLabel}
      />
      <SummaryModal
        isOpen={showSummaryModal}
        onClose={() => setShowSummaryModal(false)}
        avgCompliance={avgCompliance}
        lajuPeningkatan={lajuPeningkatan}
        proyeksiCapaiTarget={proyeksiCapaiTarget}
        roomsCapaiTarget={roomsCapaiTarget}
        totalWaste={totalWaste}
        periodLabel={periodLabel}
        categoryComposition={categoryComposition}
      />
    </div>
  );
};

export default KepsekDashboard;
