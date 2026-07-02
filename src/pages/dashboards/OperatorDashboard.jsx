import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle, Info, ChevronRight, PackageOpen, Leaf, Recycle, Trash2, Loader2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import ScaleScanner from '../../components/ScaleScanner';
import SorterCapture from '../../components/SorterCapture';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api/v1';

// ─── Helpers ────────────────────────────────────────────────────────────────
const STEPS = [
  { num: 1, label: 'Scan Tong', desc: 'Foto tong untuk deteksi nomor ruangan & berat awal' },
  { num: 2, label: 'Klasifikasi', desc: 'Tebar sampah & foto untuk analisis AI' },
];

const categoryStyle = {
  organik:   { bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', text: 'text-emerald-400', dot: 'bg-emerald-500', icon: Leaf, label: 'Hijau (Organik)' },
  anorganik: { bg: 'bg-rose-500/10',    border: 'border-rose-500/25',    text: 'text-rose-400',    dot: 'bg-rose-500',    icon: Recycle, label: 'Pink (Anorganik)' },
  residu:    { bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   text: 'text-amber-400',   dot: 'bg-amber-500',   icon: Trash2, label: 'Kuning (Residu)' },
};

// ─── Stepper UI ─────────────────────────────────────────────────────────────
const Stepper = ({ phase }) => (
  <div className="flex items-center gap-2 mb-8">
    {STEPS.map((step, idx) => {
      const done = phase > step.num;
      const active = phase === step.num;
      return (
        <div key={step.num} className="flex items-center gap-2 flex-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 transition-all duration-300 ${
              done   ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/30' :
              active ? 'bg-slate-200 text-slate-900 border-2 border-emerald-500 shadow-lg shadow-emerald-500/20' :
                       'bg-slate-100 text-slate-500 border border-slate-200'
            }`}>
              {done ? <Check size={16} /> : step.num}
            </div>
            <div className="hidden sm:block min-w-0">
              <div className={`text-xs font-bold truncate ${active ? 'text-slate-900' : done ? 'text-emerald-400' : 'text-slate-500'}`}>{step.label}</div>
              <div className="text-[10px] text-slate-600 truncate">{step.desc}</div>
            </div>
          </div>
          {idx < STEPS.length - 1 && (
            <div className={`flex-1 h-px mx-2 transition-all duration-500 ${done ? 'bg-emerald-500' : 'bg-slate-100'}`} />
          )}
        </div>
      );
    })}
  </div>
);

// ─── Info Row ────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value, highlight, valueClass }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-slate-100/60 last:border-0">
    <span className="text-sm text-slate-400">{label}</span>
    <span className={`text-sm font-semibold ${valueClass || (highlight ? 'text-emerald-400' : 'text-slate-900')}`}>{value || '—'}</span>
  </div>
);

const warnaColorClass = (warna) => {
  const map = { hijau: 'text-emerald-400', pink: 'text-rose-400', kuning: 'text-amber-400' };
  return map[warna?.toLowerCase()] || 'text-slate-900';
};

// ─── Weight Display Row ────────────────────────────────────────────────────────
const WeightRow = ({ type, value }) => {
  const s = categoryStyle[type];
  const Icon = s.icon;
  const labels = { organik: 'Organik', anorganik: 'Anorganik', residu: 'Residu' };
  return (
    <div className={`flex items-center justify-between p-4 rounded-2xl ${s.bg} border ${s.border}`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg ${s.bg} border ${s.border} flex items-center justify-center`}>
          <Icon size={16} className={s.text} />
        </div>
        <span className={`font-semibold ${s.text}`}>{labels[type]}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-slate-900 text-lg font-mono font-bold">{value}</span>
        <span className="text-slate-500 text-sm font-semibold w-7">kg</span>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────
const OperatorDashboard = () => {
  const [phase, setPhase] = useState(1);
  const [sessionRecords, setSessionRecords] = useState([]); // Array of completed records in this session

  // Fase 1 state
  const [scaleData, setScaleData] = useState(null); // { warna, ruangan, berat: {organik, anorganik, residu}, confidence, imageDataUrl }
  
  // Fase 2 state
  const [sortResult, setSortResult] = useState(null); // { items, contamination_count, imageDataUrl }

  // Submit state
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Fase 1: scan timbangan dengan Gemini Vision API + Structured Output
  const handleScaleScan = async ({ warna, ruangan, berat, confidence, imageDataUrl }) => {
    console.log('[ScaleScan] Warna:', warna, 'Ruangan:', ruangan, 'Berat:', berat);
    
    // Check duplicate sebelum lanjut
    try {
      const token = localStorage.getItem('token');
      const checkResponse = await axios.get(
        `${API_BASE}/waste/operator/check-duplicate`,
        {
          params: { ruangan, warna },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      if (checkResponse.data.exists) {
        toast.error(
          `Hari ini ruangan ini sudah ada. Silakan pilih ruangan atau warna lain.`,
          {
            duration: 5000,
            icon: '⚠️',
          }
        );
        return;
      }
    } catch (err) {
      console.error('[DuplicateCheck] Error:', err);
      // Tetap lanjut jika check gagal (tidak blocking)
    }
    
    setScaleData({
      warna,
      ruangan,
      berat,
      confidence,
      imageDataUrl
    });
  };

  // Fase 2: hasil sortir selesai, langsung save
  const handleSortComplete = async (result) => {
    console.log('[SortComplete]', result);
    setSortResult(result);
    
    // Auto-save setelah Fase 2 selesai
    await submitToBackend(result);
  };
  
  // Map warna tong ke category bucket untuk logika kontaminasi
  const getBucketCategory = (warna) => {
    const map = {
      'hijau': 'organik',
      'pink': 'anorganik', 
      'kuning': 'residu'
    };
    return map[warna.toLowerCase()] || 'anorganik';
  };

  const submitToBackend = async (sortData) => {
    if (!scaleData) {
      toast.error('Data scan timbangan tidak lengkap');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      const token = localStorage.getItem('token');
      
      // Hitung jumlah pieces per kategori dari items
      const organikCount = sortData.items.filter(item => item.category === 'organik').length;
      const anorganikCount = sortData.items.filter(item => item.category === 'anorganik').length;
      const residuCount = sortData.items.filter(item => item.category === 'residu').length;
      
      // Build temuan text berdasarkan kontaminasi yang terdeteksi
      let temuanText = '';
      if (sortData.contamination_count > 0) {
        // List kontaminasi items
        const contaminatedItems = sortData.items.filter(item => item.is_contamination);
        const itemList = contaminatedItems.map(item => `${item.type} (${item.category})`).join(', ');
        temuanText = `⚠️ Ditemukan ${sortData.contamination_count} item kontaminasi di tong ${scaleData.warna.toUpperCase()}:\n${itemList}\n\nItem-item ini seharusnya tidak ada di tong ${scaleData.warna} (${getBucketCategory(scaleData.warna)}).`;
      } else {
        temuanText = `✅ Tidak ada kontaminasi terdeteksi. Semua item di tong ${scaleData.warna.toUpperCase()} sudah sesuai kategori ${getBucketCategory(scaleData.warna)}.`;
      }
      
      const payload = {
        // Fase 1
        warna: scaleData.warna,
        ruangan: scaleData.ruangan,
        kondisi_awal_berat: scaleData.berat.organik + scaleData.berat.anorganik + scaleData.berat.residu, // Total berat
        confidence_scale: scaleData.confidence,
        foto_timbangan: scaleData.imageDataUrl,
        manual_input: scaleData.manual_input || false, // Flag manual input
        
        // Fase 2
        kondisi_pemilahan_organik: organikCount,
        kondisi_pemilahan_anorganik: anorganikCount,
        kondisi_pemilahan_residu: residuCount,
        contamination_count: sortData.contamination_count,
        foto_sortir: sortData.imageDataUrl,
        temuan: temuanText,
      };
      
      console.log('[OperatorSubmit] Payload:', payload);
      
      const response = await axios.post(
        `${API_BASE}/waste/operator/submit`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      console.log('[OperatorSubmit] Response:', response.data);
      
      setSaving(false);
      setSaved(true);
      
      // Add to session records
      setSessionRecords(prev => [...prev, {
        ...payload,
        id: response.data.id,
        week_number: response.data.week_number,
        year: response.data.year,
        timestamp: new Date().toISOString()
      }]);
      
      // Show success toast
      toast.success(
        `Data berhasil disimpan! Week: ${response.data.week_number}, Year: ${response.data.year}`,
        {
          duration: 3000,
          icon: '✅',
        }
      );
      
    } catch (err) {
      console.error('[OperatorSubmit] Error:', err);
      setSaving(false);
      
      let errorMsg = 'Gagal menyimpan data';
      
      if (err.response) {
        errorMsg = err.response.data?.detail || err.response.data?.message || 
                   `Server error: HTTP ${err.response.status}`;
        
        if (err.response.status === 409) {
          errorMsg = `Hari ini ruangan ini sudah ada. Silakan gunakan ruangan atau warna lain.`;
        }
      } else if (err.request) {
        errorMsg = 'Tidak dapat terhubung ke server';
      }
      
      setSaveError(errorMsg);
      toast.error(errorMsg, { duration: 5000 });
    }
  };

  const handleReset = () => {
    setPhase(1);
    setScaleData(null);
    setSortResult(null);
    setSaving(false);
    setSaved(false);
    setSaveError('');
    // Note: sessionRecords tetap dipertahankan
  };
  
  const handleNewSession = () => {
    setSessionRecords([]);
    handleReset();
  };

  const totalInitial = scaleData
    ? (scaleData.berat.organik + scaleData.berat.anorganik + scaleData.berat.residu).toFixed(1)
    : '—';

  return (
    <div className="max-w-6xl mx-auto pb-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Meja Sortir</h1>
        <p className="text-slate-400 text-sm mt-1">Alur kerja pemilahan sampah berbasis foto & AI (Sistem Mingguan)</p>
      </div>

      <Stepper phase={phase} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ── LEFT PANEL ── */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatePresence mode="wait">

            {/* ─ FASE 1: Info hasil scan ─ */}
            {phase === 1 && (
              <motion.div key="p1-info" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                className="card p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
                    <PackageOpen size={18} className="text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Kondisi Awal (Hulu)</h3>
                    <p className="text-xs text-slate-500">Berat awal dari timbangan</p>
                  </div>
                </div>

                {scaleData ? (
                  <div className="space-y-1">
                    <InfoRow label="Warna Tong" value={scaleData.warna.toUpperCase()} valueClass={warnaColorClass(scaleData.warna)} />
                    <InfoRow label="Nomor Ruangan" value={scaleData.ruangan} />
                    <InfoRow label="Confidence AI" value={`${scaleData.confidence}%`} />
                    <div className="pt-3 mt-1">
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-3">Berat per Kategori</p>
                      <div className="space-y-2.5">
                        {['organik', 'anorganik', 'residu'].map(t => (
                          <WeightRow key={t} type={t} value={scaleData.berat[t]} />
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between bg-slate-100 rounded-xl px-4 py-3 border border-slate-200">
                        <span className="text-sm text-slate-400">Total Berat Awal</span>
                        <span className="text-lg font-black text-slate-900">{totalInitial} kg</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-8 gap-3 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                      <Info size={20} className="text-slate-500" />
                    </div>
                    <p className="text-slate-500 text-sm">Scan timbangan untuk ekstrak data otomatis</p>
                    <p className="text-slate-600 text-xs">Warna, Ruangan, dan Berat akan terdeteksi oleh AI</p>
                  </div>
                )}

                {scaleData && (
                  <button
                    onClick={() => setPhase(2)}
                    className="w-full mt-6 py-3.5 rounded-xl btn-primary font-bold flex items-center justify-center gap-2"
                  >
                    Lanjut ke Sortir <ChevronRight size={18} />
                  </button>
                )}
              </motion.div>
            )}

            {/* ─ FASE 2: Hasil deteksi & auto-save ─ */}
            {phase === 2 && (
              <motion.div key="p2-info" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                className="card p-6">
                <h3 className="font-bold text-slate-900 text-base mb-1">Kondisi Pemilahan</h3>
                <p className="text-xs text-slate-500 mb-5">Hasil analisis AI + jumlah pieces</p>

                {sortResult ? (
                  <>
                    {/* Summary stats */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                      {['organik', 'anorganik', 'residu'].map(cat => {
                        const s = categoryStyle[cat];
                        const count = sortResult.items.filter(d => d.category === cat).length;
                        return (
                          <div key={cat} className={`${s.bg} border ${s.border} rounded-xl p-3 text-center`}>
                            <div className={`text-2xl font-black ${s.text}`}>{count}</div>
                            <div className={`text-[10px] font-semibold mt-0.5 ${s.text} capitalize`}>{cat}</div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Contamination alert */}
                    {sortResult.contamination_count > 0 && (
                      <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-4 flex items-start gap-3 mb-4">
                        <AlertCircle size={18} className="text-rose-400 flex-shrink-0 mt-0.5" />
                        <p className="text-rose-600 text-sm"><strong>{sortResult.contamination_count} item</strong> terdeteksi di tong yang salah.</p>
                      </div>
                    )}

                    {sortResult.contamination_count === 0 && (
                      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4 flex items-center gap-3 mb-4">
                        <Check size={18} className="text-emerald-400" />
                        <p className="text-emerald-600 text-sm font-medium">Tidak ada kontaminasi terdeteksi.</p>
                      </div>
                    )}

                    {/* Save status */}
                    {saving && (
                      <div className="flex items-center justify-center gap-3 py-4 bg-blue-500/10 border border-blue-500/25 rounded-xl mb-4">
                        <Loader2 size={20} className="text-blue-400 animate-spin" />
                        <span className="text-blue-400 font-semibold">Menyimpan data...</span>
                      </div>
                    )}

                    {saved && (
                      <div className="flex items-center justify-center gap-3 py-4 bg-emerald-500/10 border border-emerald-500/25 rounded-xl mb-4">
                        <Check size={20} className="text-emerald-400" />
                        <span className="text-emerald-400 font-bold">Data berhasil disimpan!</span>
                      </div>
                    )}

                    {saveError && (
                      <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-4 flex items-start gap-3 mb-4">
                        <AlertCircle size={18} className="text-rose-400 flex-shrink-0 mt-0.5" />
                        <p className="text-rose-600 text-sm">{saveError}</p>
                      </div>
                    )}

                    {saved && (
                      <div className="space-y-3">
                        <div className="bg-slate-100 border border-slate-200 rounded-xl p-4">
                          <p className="text-slate-400 text-xs font-semibold mb-1">Sesi Ini</p>
                          <p className="text-slate-900 text-2xl font-black">{sessionRecords.length} Tong</p>
                          <p className="text-slate-500 text-xs mt-1">Berhasil diproses</p>
                        </div>
                        
                        <button
                          onClick={handleReset}
                          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 transition-all"
                        >
                          <ChevronRight size={18} /> Lanjut Scan Tong Berikutnya
                        </button>
                        
                        <Link
                          to="/dashboard/operator/weekly"
                          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-semibold flex items-center justify-center gap-2 transition-all"
                        >
                          <ExternalLink size={16} /> Lihat Data Mingguan
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center py-8 gap-3 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                      <Info size={20} className="text-slate-500" />
                    </div>
                    <p className="text-slate-500 text-sm">Tebar sampah di area sortir, lalu ambil foto untuk klasifikasi AI</p>
                    <p className="text-slate-600 text-xs">Data akan otomatis tersimpan setelah foto</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── RIGHT PANEL: Camera ── */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">

            {/* Fase 1 — scan timbangan */}
            {phase === 1 && (
              <motion.div key="cam-1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                className="card p-6">
                <div className="mb-5">
                  <h3 className="font-bold text-slate-900 text-base">Scan Timbangan Tong Sampah</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Ambil foto timbangan — AI akan otomatis ekstrak warna, ruangan, dan berat</p>
                </div>
                <ScaleScanner
                  onScanned={handleScaleScan}
                  onReset={() => setScaleData(null)}
                />
              </motion.div>
            )}

            {/* Fase 2 — foto sortir */}
            {phase === 2 && scaleData && (
              <motion.div key="cam-2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                className="card p-6">
                <div className="mb-5">
                  <h3 className="font-bold text-slate-900 text-base">Foto Sampah Tebar</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tebar sampah dari tong <strong className="text-slate-900 capitalize">{scaleData.warna}</strong> di area sortir, ambil foto — AI akan mengklasifikasikan setiap item
                  </p>
                </div>
                <SorterCapture
                  currentBucket={getBucketCategory(scaleData.warna)}
                  onResult={handleSortComplete}
                  onReset={() => setSortResult(null)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default OperatorDashboard;
