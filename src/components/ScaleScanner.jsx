import { useRef, useState, useCallback } from 'react';
import { Camera, RotateCcw, Scan, Loader2, Scale, CheckCircle, AlertCircle, Edit3, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api/v1';

/**
 * ScaleScanner — Scan foto timbangan untuk ekstrak warna, ruangan, dan berat
 * Props:
 *   onScanned({ warna, ruangan, berat, confidence, imageDataUrl }) — dipanggil saat scan selesai
 *   onReset() — dipanggil saat reset/scan ulang
 */
const ScaleScanner = ({ onScanned, onReset }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [step, setStep] = useState('idle'); // idle | preview | processing | result | error | manual_edit
  const [capturedImg, setCapturedImg] = useState(null);
  const [result, setResult] = useState(null); // { warna, ruangan, berat, confidence }
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Manual input states
  const [manualData, setManualData] = useState({
    warna: '',
    ruangan: '',
    berat_total: ''
  });

  // Buka kamera
  const startCamera = useCallback(async () => {
    setError('');
    setResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera tidak tersedia. Buka situs ini via HTTPS atau localhost agar browser mengizinkan akses kamera.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: { ideal: 'environment' }, 
          width: { ideal: 1920 },   // Higher resolution for better OCR
          height: { ideal: 1080 }    // Support both portrait & landscape
        },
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
      const errMsg = e.message || String(e);
      setError(`Gagal mengakses kamera: ${errMsg}`);
      console.error('[ScaleScanner] Camera error:', e);
    }
  }, []);

  // Ambil foto dan scan
  const scanScale = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas) {
      setError('Video atau canvas tidak tersedia');
      return;
    }

    try {
      // Capture frame dengan quality tinggi - support landscape & portrait
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Stop camera stream immediately untuk lebih responsive
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      
      setStep('processing');
      setUploadProgress(0);
      
      // Convert canvas langsung ke Blob (LEBIH CEPAT daripada dataURL -> fetch -> blob)
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.90); // Quality 0.90 = balance size/quality
      });
      
      // Simpan dataURL hanya untuk preview (background process)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImg(dataUrl);
      
      // Buat FormData
      const formData = new FormData();
      formData.append('file', blob, 'scale-photo.jpg');
      
      console.log('[ScaleScanner] Uploading...', {
        blobSize: blob.size,
        blobType: blob.type
      });
      
      // Upload ke backend dengan axios
      const response = await axios.post(
        `${API_BASE}/vision/scan-scale`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / (progressEvent.total || progressEvent.loaded)
            );
            setUploadProgress(percentCompleted);
            console.log('[ScaleScanner] Upload progress:', percentCompleted + '%');
          }
        }
      );
      
      console.log('[ScaleScanner] Response:', response.data);
      
      // Handle error dalam response
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      // Check if detection quality is poor or data incomplete
      const needsManualInput = 
        !response.data.warna || 
        !response.data.ruangan || 
        response.data.ruangan === 'UNKNOWN' ||
        response.data.confidence < 50 ||
        (response.data.berat.organik === 0 && response.data.berat.anorganik === 0 && response.data.berat.residu === 0);
      
      if (needsManualInput) {
        // Populate manual form with detected values (if any)
        setManualData({
          warna: response.data.warna || '',
          ruangan: response.data.ruangan !== 'UNKNOWN' ? response.data.ruangan : '',
          berat_total: (response.data.berat.organik + response.data.berat.anorganik + response.data.berat.residu).toFixed(1)
        });
        setResult(response.data); // Keep original result for reference
        setStep('manual_edit');
        setError('⚠️ Deteksi tidak sempurna. Silakan periksa dan lengkapi data secara manual.');
      } else {
        // Good detection, proceed normally
        setResult(response.data);
        setStep('result');
        
        // Callback ke parent dengan imageDataUrl
        if (onScanned) {
          onScanned({
            ...response.data,
            imageDataUrl: dataUrl
          });
        }
      }
      
    } catch (err) {
      console.error('[ScaleScanner] Scan error:', err);
      
      let errorMessage = 'Gagal scan timbangan';
      
      if (err.response) {
        // HTTP error dari server
        errorMessage = err.response.data?.detail || err.response.data?.error || 
                      `Server error: HTTP ${err.response.status}`;
      } else if (err.request) {
        // Request dibuat tapi tidak ada response
        errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setStep('error');
      
      // Restart camera jika error
      setTimeout(() => {
        setStep('idle');
        setError('');
      }, 3000);
    }
  }, [onScanned]);

  // Handle manual input submit
  const handleManualSubmit = useCallback(() => {
    // Validate manual input
    if (!manualData.warna || !manualData.ruangan || !manualData.berat_total) {
      toast.error('Semua field wajib diisi!', { duration: 3000 });
      return;
    }

    const beratNum = parseFloat(manualData.berat_total);
    if (isNaN(beratNum) || beratNum <= 0) {
      toast.error('Berat harus berupa angka positif!', { duration: 3000 });
      return;
    }

    // Berat hanya masuk ke kategori sesuai warna tong
    const warna = manualData.warna.toLowerCase();
    const berat = {
      organik:   warna === 'hijau'  ? beratNum : 0,
      anorganik: warna === 'pink'   ? beratNum : 0,
      residu:    warna === 'kuning' ? beratNum : 0,
    };

    // Build result object with manual data
    const manualResult = {
      warna,
      ruangan: manualData.ruangan.toUpperCase(),
      berat,
      confidence: 100, // Manual input = 100% confidence
      manual_input: true
    };
    
    setResult(manualResult);
    setStep('result');
    setError('');
    
    // Callback ke parent
    if (onScanned) {
      onScanned({
        ...manualResult,
        imageDataUrl: capturedImg
      });
    }
  }, [manualData, capturedImg, onScanned]);
  
  // Reset untuk scan ulang
  const handleReset = useCallback(() => {
    // Stop stream jika masih aktif
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    
    setCapturedImg(null);
    setResult(null);
    setError('');
    setUploadProgress(0);
    setManualData({ warna: '', ruangan: '', berat_total: '' });
    setStep('idle');
    
    if (onReset) {
      onReset();
    }
  }, [onReset]);

  // Hitung total berat
  const totalWeight = result?.berat 
    ? (result.berat.organik + result.berat.anorganik + result.berat.residu).toFixed(1)
    : '0.0';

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
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            step === 'preview' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Captured image */}
        {(step === 'processing' || step === 'result') && capturedImg && (
          <img
            src={capturedImg}
            alt="captured scale"
            className="absolute inset-0 w-full h-full object-contain"
          />
        )}

        {/* Idle state */}
        {step === 'idle' && (
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
              <Scale size={28} className="text-slate-400" />
            </div>
            <p className="text-slate-400 text-sm text-center px-6">
              Arahkan kamera ke timbangan untuk scan otomatis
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
              <p className="text-emerald-300 text-xs font-medium">Pastikan timbangan terlihat jelas</p>
            </div>
          </div>
        )}

        {/* Processing state */}
        {step === 'processing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-sm z-20 gap-4">
            <Loader2 className="w-14 h-14 text-emerald-400 animate-spin" />
            <div className="text-center">
              <p className="text-white font-semibold text-sm">Scanning timbangan...</p>
              {uploadProgress > 0 && (
                <div className="mt-2 w-48">
                  <div className="bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-slate-400 text-xs mt-1">{uploadProgress}%</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Result badge removed per user request */}

        {/* Error badge */}
        {step === 'error' && error && (
          <div className="absolute top-3 left-3 right-3 bg-rose-500/90 backdrop-blur-sm px-4 py-2 rounded-xl border border-rose-400 z-20 shadow-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-slate-900 flex-shrink-0" />
            <span className="text-slate-900 text-sm font-medium">{error}</span>
          </div>
        )}
      </div>

      {/* Hidden canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Error message */}
      {error && step !== 'error' && step !== 'manual_edit' && (
        <div className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2 flex items-start gap-2">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      
      {/* Manual Input Form */}
      {step === 'manual_edit' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5 space-y-4">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-amber-400 font-bold text-sm">Deteksi Tidak Sempurna</h3>
              <p className="text-amber-300/80 text-xs mt-1">
                AI tidak dapat mendeteksi data dengan akurat. Silakan lengkapi data secara manual.
              </p>
            </div>
          </div>
          
          {/* Warna Tong */}
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">
              Warna Tong <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['hijau', 'pink', 'kuning'].map(color => (
                <button
                  key={color}
                  onClick={() => setManualData(prev => ({ ...prev, warna: color }))}
                  className={`py-2.5 px-3 rounded-xl font-semibold text-sm capitalize transition-all ${
                    manualData.warna === color
                      ? color === 'hijau' 
                        ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/30' 
                        : color === 'pink'
                        ? 'bg-rose-500 text-slate-900 shadow-lg shadow-rose-500/30'
                        : 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/30'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
          
          {/* Nomor Ruangan */}
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">
              Nomor Ruangan <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={manualData.ruangan}
              onChange={(e) => setManualData(prev => ({ ...prev, ruangan: e.target.value }))}
              placeholder="Contoh: 205, 301"
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          
          {/* Berat Total */}
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">
              Berat Total (kg) <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={manualData.berat_total}
              onChange={(e) => setManualData(prev => ({ ...prev, berat_total: e.target.value }))}
              placeholder="Contoh: 5.2"
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <p className="text-slate-500 text-xs mt-1">Masukkan berat total yang tertera di timbangan</p>
          </div>
          
          {/* Error dalam manual input */}
          {error && (
            <div className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2 flex items-center gap-2">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}
          
          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleManualSubmit}
              className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-900 font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Save size={18} /> Konfirmasi Data
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Result display */}
      {step === 'result' && result && (
        <div className="bg-white/95 border border-slate-200 rounded-xl p-4 space-y-3">
          {/* Manual input badge */}
          {result.manual_input && (
            <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2 mb-2">
              <Edit3 size={14} className="text-blue-400" />
              <span className="text-blue-400 text-xs font-semibold">Data diinput manual oleh operator</span>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">Warna Tong</span>
            <span className="text-slate-900 font-semibold capitalize">{result.warna}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-sm">Nomor Ruangan</span>
            <span className="text-emerald-400 font-bold">{result.ruangan}</span>
          </div>
          <div className="pt-2 border-t border-slate-200">
            <p className="text-slate-500 text-xs font-semibold uppercase mb-2">Berat Per Kategori</p>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">🟢 Organik</span>
                <span className="text-slate-900 font-mono">{result.berat.organik} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">🔴 Anorganik</span>
                <span className="text-slate-900 font-mono">{result.berat.anorganik} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 text-sm">🟡 Residu</span>
                <span className="text-slate-900 font-mono">{result.berat.residu} kg</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-slate-700 font-semibold">Total Berat</span>
              <span className="text-emerald-400 text-lg font-black">{totalWeight} kg</span>
            </div>
          </div>
          
          {/* Edit button - allow re-editing */}
          <button
            onClick={() => {
              setManualData({
                warna: result.warna,
                ruangan: result.ruangan,
                berat_total: totalWeight
              });
              setStep('manual_edit');
            }}
            className="w-full mt-2 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-sm font-medium flex items-center justify-center gap-2 transition-all"
          >
            <Edit3 size={14} /> Edit Data
          </button>
        </div>
      )}

      {/* Controls */}
      {step === 'idle' && (
        <button
          onClick={startCamera}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-400 hover:to-purple-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 transition-all active:scale-95"
        >
          <Camera size={18} /> Buka Kamera Scan Timbangan
        </button>
      )}

      {step === 'preview' && (
        <button
          onClick={scanScale}
          className="w-full py-4 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 hover:bg-slate-100"
        >
          <Scan size={22} /> Scan Timbangan
        </button>
      )}

      {step === 'result' && (
        <button
          onClick={handleReset}
          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <RotateCcw size={16} /> Scan Ulang
        </button>
      )}
    </div>
  );
};

export default ScaleScanner;
