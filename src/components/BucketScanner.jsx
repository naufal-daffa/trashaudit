import { useRef, useState, useCallback } from 'react';
import { Camera, RotateCcw, Scan, Loader2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api/v1';

// Warna UI untuk setiap kategori
const CATEGORY_COLORS = {
  organik: {
    bg: 'bg-emerald-500',
    border: 'border-emerald-500',
    text: 'text-emerald-500',
    glow: 'shadow-emerald-500/50'
  },
  anorganik: {
    bg: 'bg-rose-500',
    border: 'border-rose-500',
    text: 'text-rose-500',
    glow: 'shadow-rose-500/50'
  },
  residu: {
    bg: 'bg-amber-500',
    border: 'border-amber-500',
    text: 'text-amber-500',
    glow: 'shadow-amber-500/50'
  },
};

/**
 * BucketScanner — Scan tong sampah untuk deteksi kategori berdasarkan warna (Gemini Vision API)
 * Props:
 *   onDetected({ category, color, confidence, imageDataUrl }) — dipanggil saat deteksi selesai
 *   onReset() — dipanggil saat scan ulang
 */
const BucketScanner = ({ onDetected, onReset }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [step, setStep] = useState('idle'); // idle | preview | processing | result
  const [capturedImg, setCapturedImg] = useState(null);
  const [result, setResult] = useState(null); // { category, color, confidence }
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

  // Scan tong sampah
  const scanBucket = useCallback(async () => {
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

    // Kirim ke backend Gemini untuk deteksi warna tong
    try {
      const res = await fetch(`${API_BASE}/vision/detect-bucket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ image: b64Pure }),
      });

      if (!res.ok) throw new Error(`Server error: HTTP ${res.status}`);
      const data = await res.json();

      // Backend return error field
      if (data.error && !data.category) {
        throw new Error(data.error);
      }

      if (!data.category) {
        throw new Error('Tidak dapat mendeteksi kategori tong. Pastikan tong terlihat jelas dalam foto.');
      }

      setResult(data);
      setStep('result');
      onDetected?.({ 
        category: data.category, 
        color: data.color, 
        confidence: data.confidence,
        imageDataUrl: dataUrl 
      });
    } catch (e) {
      console.error('[BucketScanner] Detection failed:', e);
      setError(`Gagal mendeteksi tong: ${e.message}`);
      streamRef.current = null;
      setStep('error');
    }
  }, [onDetected]);

  const handleRetry = () => {
    // Pastikan stream lama bersih
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCapturedImg(null);
    setResult(null);
    setStep('idle');
    onReset?.();
  };

  const categoryInfo = result?.category ? CATEGORY_COLORS[result.category] : CATEGORY_COLORS.anorganik;

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Viewport */}
      <div className="relative bg-slate-950 rounded-2xl overflow-hidden aspect-video border border-slate-100 flex items-center justify-center">

        {/* Live camera */}
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${step === 'preview' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        />

        {/* Captured image */}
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
            <p className="text-slate-400 text-sm text-center px-6">
              Arahkan kamera ke tong sampah untuk mendeteksi kategori
            </p>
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
              <p className="text-emerald-300 text-xs font-medium">Pastikan tong terlihat jelas</p>
            </div>
          </div>
        )}

        {/* Processing spinner */}
        {step === 'processing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-sm z-20 gap-4">
            <Loader2 className="w-14 h-14 text-emerald-400 animate-spin" />
            <p className="text-white font-semibold text-sm">Mendeteksi warna tong...</p>
          </div>
        )}

        {/* Result badge */}
        {step === 'result' && result && (
          <div className={`absolute top-3 left-3 ${categoryInfo.bg} backdrop-blur-sm px-4 py-2 rounded-full border ${categoryInfo.border} z-20 shadow-lg ${categoryInfo.glow}`}>
            <span className="text-white text-sm font-bold capitalize">
              {result.category} ({result.confidence}%)
            </span>
          </div>
        )}

        {/* Error overlay */}
        {step === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/70 backdrop-blur-sm z-20 gap-3 px-6">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <Scan size={22} className="text-rose-400" />
            </div>
            <p className="text-white font-semibold text-sm text-center">Deteksi Gagal</p>
          </div>
        )}
      </div>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Error */}
      {error && (
        <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2">
          {error}
        </p>
      )}

      {/* Result info */}
      {step === 'result' && result && (
        <div className={`border-2 ${categoryInfo.border} rounded-xl p-4 bg-white/95`}>
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-lg ${categoryInfo.bg} flex items-center justify-center`}>
              <Scan size={24} className="text-slate-900" />
            </div>
            <div className="flex-1">
              <h3 className="text-slate-900 font-bold capitalize">{result.category}</h3>
              <p className="text-slate-400 text-xs">
                Warna: {result.color} • Confidence: {result.confidence}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      {step === 'idle' && (
        <button
          onClick={startCamera}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 transition-all active:scale-95"
        >
          <Camera size={18} /> Buka Kamera Scan
        </button>
      )}

      {step === 'error' && (
        <button
          onClick={handleRetry}
          className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <RotateCcw size={16} /> Coba Lagi
        </button>
      )}

      {step === 'preview' && (
        <button
          onClick={scanBucket}
          className="w-full py-4 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 hover:bg-slate-100"
        >
          <Scan size={22} /> Scan Tong Sampah
        </button>
      )}

      {step === 'result' && (
        <button
          onClick={handleRetry}
          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <RotateCcw size={16} /> Scan Ulang
        </button>
      )}
    </div>
  );
};

export default BucketScanner;
