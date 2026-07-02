import { useRef, useState, useCallback } from 'react';
import { Camera, RotateCcw, Check, Aperture } from 'lucide-react';

const PhotoCapture = ({ onCapture, label = 'Arahkan kamera ke objek', overlayGuide }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [step, setStep] = useState('idle'); // idle | preview | captured
  const [capturedImg, setCapturedImg] = useState(null);
  const [error, setError] = useState('');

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
        // play() setelah loadedmetadata agar tidak hitam di iOS/Chrome
        video.onloadedmetadata = () => video.play().catch(() => {});
      }
      setStep('preview');
    } catch (e) {
      setError('Gagal mengakses kamera. Pastikan izin kamera sudah diberikan. (' + (e.message || e) + ')');
    }
  }, []);

  const takePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(video, 0, 0, w, h);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImg(dataUrl);
    setStep('captured');

    // Stop stream setelah capture
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const retake = useCallback(() => {
    setCapturedImg(null);
    setStep('idle');
  }, []);

  const confirm = useCallback(() => {
    if (capturedImg) onCapture(capturedImg);
  }, [capturedImg, onCapture]);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Viewport container */}
      <div className="relative bg-slate-950 rounded-2xl overflow-hidden aspect-video border border-slate-100">

        {/* Video — selalu di DOM, visibilitas diatur lewat CSS */}
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${step === 'preview' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        />

        {/* Captured image */}
        {step === 'captured' && capturedImg && (
          <img
            src={capturedImg}
            alt="captured"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Idle placeholder */}
        {step === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
              <Camera size={28} className="text-slate-400" />
            </div>
            <p className="text-slate-400 text-sm text-center px-4">{label}</p>
          </div>
        )}

        {/* Viewfinder overlay saat preview */}
        {step === 'preview' && (
          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 border-emerald-400/70 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-10 h-10 border-t-2 border-r-2 border-emerald-400/70 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-10 h-10 border-b-2 border-l-2 border-emerald-400/70 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 border-emerald-400/70 rounded-br-lg" />
            {overlayGuide}
          </div>
        )}

        {/* Captured badge */}
        {step === 'captured' && (
          <div className="absolute top-3 right-3 bg-emerald-500 rounded-full p-1.5 z-10 shadow-lg shadow-emerald-500/40">
            <Check size={16} className="text-slate-900" />
          </div>
        )}
      </div>

      {/* Hidden canvas for snapshot */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Error */}
      {error && (
        <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">{error}</p>
      )}

      {/* Controls */}
      {step === 'idle' && (
        <button
          onClick={startCamera}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-900 font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Camera size={18} /> Buka Kamera
        </button>
      )}

      {step === 'preview' && (
        <button
          onClick={takePhoto}
          className="w-full py-4 rounded-xl bg-white text-slate-900 font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 hover:bg-slate-100"
        >
          <Aperture size={22} /> Ambil Foto
        </button>
      )}

      {step === 'captured' && (
        <div className="flex gap-3">
          <button
            onClick={retake}
            className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <RotateCcw size={16} /> Ulangi
          </button>
          <button
            onClick={confirm}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-900 font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Check size={16} /> Gunakan Foto
          </button>
        </div>
      )}
    </div>
  );
};

export default PhotoCapture;
