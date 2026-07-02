import { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RotateCcw, Aperture, Scan, AlertTriangle } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api/v1';

function getColor(className = '') {
  const low = className.toLowerCase();
  if (low.includes('plastik') || low.includes('plastic') || low.includes('botol')) return '#F43F5E';
  if (low.includes('makanan') || low.includes('organik') || low.includes('organic') || low.includes('sisa')) return '#10B981';
  if (low.includes('kertas') || low.includes('paper') || low.includes('kardus')) return '#3B82F6';
  if (low.includes('kaca') || low.includes('glass')) return '#8B5CF6';
  if (low.includes('logam') || low.includes('metal') || low.includes('kaleng')) return '#F59E0B';
  if (low.includes('residu') || low.includes('saset') || low.includes('styro')) return '#F97316';
  return '#06B6D4';
}

/**
 * SorterCapture — ambil foto sampah tebar, kirim ke backend, tampilkan overlay bounding box.
 * Props:
 *   currentBucket: "organik" | "anorganik" | "residu" — warna tong yang sedang di-scan
 *   onResult({ items, contamination_count, imageDataUrl }) — dipanggil saat hasil siap
 *   onReset() — dipanggil saat ulangi
 */
const SorterCapture = ({ currentBucket = 'anorganik', onResult, onReset }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [step, setStep] = useState('idle'); // idle | preview | processing | result
  const [capturedImg, setCapturedImg] = useState(null); // data url
  const [detections, setDetections] = useState([]);
  const [error, setError] = useState('');

  // Buka kamera
  const startCamera = useCallback(async () => {
    setError('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera tidak tersedia. Buka situs ini via HTTPS atau localhost agar browser mengizinkan akses kamera.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        video.onloadedmetadata = () => video.play().catch(() => {});
      }
      setStep('preview');
    } catch (e) {
      setError('Gagal mengakses kamera. Pastikan izin sudah diberikan. (' + (e.message || e) + ')');
    }
  }, []);

  // Kirim foto ke backend via HTTP POST → model Gemini
  const analyzePhoto = useCallback(async (b64Pure) => {
    console.log(`[SorterCapture] Analyzing with bucket: ${currentBucket}`);
    const res = await fetch(`${API_BASE}/vision/detect-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
      body: JSON.stringify({ image: b64Pure, current_bucket: currentBucket }),
    });

    if (!res.ok) throw new Error(`Server error: HTTP ${res.status}`);
    return await res.json();
  }, [currentBucket]);

  // Ambil foto & proses
  const takeAndAnalyze = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Pastikan video sudah siap render frame (readyState >= 2 = HAVE_CURRENT_DATA)
    if (video.readyState < 2 || !video.videoWidth) {
      setError('Kamera belum siap. Tunggu sebentar lalu coba lagi.');
      return;
    }

    // Capture frame
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const b64Pure = dataUrl.split(',')[1];

    // Matikan stream
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCapturedImg(dataUrl);
    setStep('processing');

    // Kirim ke backend Gemini
    try {
      const result = await analyzePhoto(b64Pure);

      // Backend return error field (rate limit, API key, dll)
      if (result.error && (!result.items || result.items.length === 0)) {
        throw new Error(result.error);
      }

      const items = result.items || [];
      const contamination_count = result.contamination_count || 0;
      
      // Gunakan segmented_image dari backend jika tersedia
      const finalImage = result.segmented_image || dataUrl;
      
      setDetections(items);
      setCapturedImg(finalImage);  // Update dengan gambar yang sudah ada segmentasi
      setStep('result');
      onResult?.({ items, contamination_count, imageDataUrl: finalImage });
    } catch (e) {
      console.error('[SorterCapture] Detection failed:', e);
      setError(`Gagal terhubung ke model AI: ${e.message}`);
      streamRef.current = null;
      setStep('error');
    }
  }, [analyzePhoto, onResult]);

  const handleRetake = () => {
    // Pastikan stream lama bersih
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCapturedImg(null);
    setDetections([]);
    setStep('idle');
    onReset?.();
  };

  // Category color map
  const categoryColors = {
    organik: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-400' },
    anorganik: { bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-400' },
    residu: { bg: 'bg-amber-500/15', border: 'border-amber-500/30', text: 'text-amber-400' },
  };

  // Count per category
  const summary = detections.reduce((acc, d) => {
    const cat = d.category || 'residu';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Viewport */}
      <div className="relative bg-slate-950 rounded-2xl overflow-hidden aspect-video border border-slate-100 flex items-center justify-center">

        {/* Live camera — selalu di DOM, sembunyikan via CSS saat tidak dipakai */}
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${step === 'preview' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        />

        {/* Captured image (sudah dengan segmentasi dari backend) */}
        {(step === 'processing' || step === 'result' || step === 'error') && capturedImg && (
          <img
            src={capturedImg}
            alt="captured"
            className="absolute inset-0 w-full h-full object-contain"
          />
        )}

        {/* Idle */}
        {step === 'idle' && (
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
              <Scan size={28} className="text-slate-400" />
            </div>
            <p className="text-slate-400 text-sm text-center px-6">Tebar sampah di lantai, lalu ambil foto untuk klasifikasi AI</p>
          </div>
        )}

        {/* Preview guide */}
        {step === 'preview' && (
          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 border-emerald-400/70 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-10 h-10 border-t-2 border-r-2 border-emerald-400/70 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-10 h-10 border-b-2 border-l-2 border-emerald-400/70 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 border-emerald-400/70 rounded-br-lg" />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <p className="text-emerald-300 text-xs font-medium">Pastikan semua sampah terlihat jelas</p>
            </div>
          </div>
        )}

        {/* Processing spinner */}
        {step === 'processing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-sm z-20 gap-4">
            <div className="w-14 h-14 border-4 border-slate-700 border-t-emerald-400 rounded-full animate-spin" />
            <p className="text-white font-semibold text-sm">AI sedang menganalisis...</p>
          </div>
        )}

        {/* Result badge */}
        {step === 'result' && (
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-emerald-500/40 z-20">
            <span className="text-emerald-400 text-xs font-bold">{detections.length} objek terdeteksi</span>
          </div>
        )}

        {/* Error overlay — keeps captured image visible */}
        {step === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/70 backdrop-blur-sm z-20 gap-3 px-6">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <AlertTriangle size={22} className="text-rose-400" />
            </div>
            <p className="text-white font-semibold text-sm text-center">Analisis Gagal</p>
          </div>
        )}

        {/* Low confidence warning */}
        {step === 'result' && detections.some(d => d.confidence < 60) && (
          <div className="absolute top-3 right-3 bg-amber-500/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-amber-500/40 z-20 flex items-center gap-1.5">
            <AlertTriangle size={12} className="text-amber-400" />
            <span className="text-amber-400 text-xs font-bold">Ada objek tidak yakin</span>
          </div>
        )}
      </div>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Error */}
      {error && (
        <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2">{error}</p>
      )}

      {/* Summary boxes setelah hasil */}
      {step === 'result' && detections.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {['organik', 'anorganik', 'residu'].map(cat => {
            const c = categoryColors[cat];
            const count = summary[cat] || 0;
            return (
              <div key={cat} className={`${c.bg} border ${c.border} rounded-xl p-3 text-center`}>
                <div className={`text-2xl font-black ${c.text}`}>{count}</div>
                <div className={`text-xs font-semibold mt-0.5 ${c.text} capitalize`}>{cat}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detection list */}
      {step === 'result' && detections.length > 0 && (
        <div className="bg-white/85 rounded-xl border border-slate-200 overflow-hidden max-h-44 overflow-y-auto">
          <div className="px-4 py-2 bg-slate-100 text-[10px] text-slate-400 font-semibold uppercase tracking-wider sticky top-0">
            Hasil Klasifikasi
          </div>
          <div className="divide-y divide-slate-800/60">
            {detections.map((d, i) => (
              <div key={`${d.id}-${i}`} className={`px-4 py-2.5 flex items-center justify-between ${d.confidence < 60 ? 'bg-amber-500/5' : ''}`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: getColor(d.type) }} />
                  <div>
                    <span className="text-sm text-slate-900 font-medium">{d.type}</span>
                    <span className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded capitalize ${categoryColors[d.category || 'residu']?.bg} ${categoryColors[d.category || 'residu']?.text}`}>
                      {d.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {d.confidence < 60 && <AlertTriangle size={12} className="text-amber-400" />}
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded border"
                    style={{ color: getColor(d.type), borderColor: `${getColor(d.type)}50`, backgroundColor: `${getColor(d.type)}18` }}
                  >
                    {d.confidence}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      {step === 'idle' && (
        <button
          onClick={startCamera}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 transition-all active:scale-95"
        >
          <Camera size={18} /> Buka Kamera Sortir
        </button>
      )}

      {step === 'error' && (
        <button
          onClick={handleRetake}
          className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <RotateCcw size={16} /> Coba Lagi
        </button>
      )}

      {step === 'preview' && (
        <button
          onClick={takeAndAnalyze}
          className="w-full py-4 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 hover:bg-slate-100"
        >
          <Aperture size={22} /> Foto & Analisis AI
        </button>
      )}

      {step === 'result' && (
        <button
          onClick={handleRetake}
          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <RotateCcw size={16} /> Foto Ulang
        </button>
      )}
    </div>
  );
};

export default SorterCapture;
