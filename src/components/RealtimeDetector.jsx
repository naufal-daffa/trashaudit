import { useEffect, useRef, useState, useCallback } from 'react';

const rawWsUrl = import.meta.env.VITE_WS_URL?.trim();
// Default: derive dari origin halaman saat ini (di-proxy Vite ke backend port 8000),
// jadi otomatis ikut host/protokol apapun yang dipakai browser buka frontend.
const defaultWsHost = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`;
const normalizedWsBase = rawWsUrl
  ? rawWsUrl.replace(/\/+$|\s+$/g, '')
  : defaultWsHost;
const WS_URL = normalizedWsBase.includes('/api/v1')
  ? `${normalizedWsBase}/vision/ws/detect`
  : `${normalizedWsBase}/api/v1/vision/ws/detect`;
console.log('RealtimeDetector WS_URL:', WS_URL, 'VITE_WS_URL:', rawWsUrl);

const FRAME_INTERVAL_MS = 67; // ~15 FPS ke model (tingkat optimal untuk akurasi)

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

const RealtimeDetector = ({ onDetectionUpdate }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);      // hidden canvas untuk capture frame
  const overlayRef = useRef(null);     // visible canvas untuk bounding box
  const wsRef = useRef(null);
  const intervalRef = useRef(null);
  const animFrameRef = useRef(null);
  const cameraReadyRef = useRef(false);
  const manualCloseRef = useRef(false);
  const wsOpenRef = useRef(false);

  const [cameraReady, setCameraReady] = useState(false);
  const [wsStatus, setWsStatus] = useState('idle'); // idle | connecting | connected | disconnected | error
  const [detections, setDetections] = useState([]);
  const [fps, setFps] = useState(0);
  const fpsRef = useRef({ count: 0, ts: Date.now() });

  // Sinkronisasi ukuran overlay canvas dengan elemen video aktual di layar
  const syncOverlaySize = useCallback(() => {
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay) return;
    const rect = video.getBoundingClientRect();
    if (rect.width > 0 && overlay.width !== Math.round(rect.width)) {
      overlay.width = Math.round(rect.width);
      overlay.height = Math.round(rect.height);
    }
  }, []);

  // Menggambar bounding box ke canvas overlay
  const drawDetections = useCallback((dets) => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    syncOverlaySize();

    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (dets.length > 0) {
      console.log(`[Draw] ${dets.length} boxes on ${overlay.width}x${overlay.height}`, dets.map(d => d.box));
    }

    dets.forEach((det) => {
      if (!det.box) return;
      const { x, y, w, h } = det.box;
      
      // Hitung koordinat berdasarkan ukuran canvas overlay langsung
      const px = x * overlay.width;
      const py = y * overlay.height;
      const pw = w * overlay.width;
      const ph = h * overlay.height;
      const color = getColor(det.type);

      // Efek glow bounding box
      ctx.shadowBlur = 12;
      ctx.shadowColor = color;

      // Gambar Garis Kotak
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, py, pw, ph);
      ctx.shadowBlur = 0;

      // Label teks background pill
      const label = `${det.type}  ${det.confidence}%`;
      ctx.font = 'bold 12px Inter, sans-serif';
      const tw = ctx.measureText(label).width;
      const lh = 20;
      const lx = px;
      const ly = py > lh + 2 ? py - lh - 2 : py + 2;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw + 10, lh, 4);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.fillText(label, lx + 5, ly + lh - 4);
    });
  }, [syncOverlaySize]);

  // Kirim satu frame ke WebSocket (Optimasi JPEG)
  const sendFrame = useCallback(() => {
    const ws = wsRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (!video || video.readyState < 2 || video.paused) return;

    const ctx = canvas.getContext('2d');
    
    // Standarisasi resolusi input pemrosesan YOLO (640x480) untuk efisiensi data
    const W = 640;
    const H = 480;
    canvas.width = W;
    canvas.height = H;
    ctx.drawImage(video, 0, 0, W, H);

    // Gunakan format JPEG dengan kualitas 0.85 (balance: bandwidth + akurasi)
    const b64 = canvas.toDataURL('image/jpeg', 0.85);
    
    // Kirim string base64 bersih tanpa skema prefix data URI
    const pureBase64 = b64.split(',')[1];
    if (pureBase64) {
      ws.send(pureBase64);
    }

    // Hitung statistik FPS hulu
    fpsRef.current.count++;
    const now = Date.now();
    if (now - fpsRef.current.ts >= 1000) {
      setFps(fpsRef.current.count);
      fpsRef.current = { count: 0, ts: now };
    }
  }, []);

  // Hubungkan WebSocket
  const connectWs = useCallback(() => {
    setWsStatus('connecting');
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected:', WS_URL);
      wsOpenRef.current = true;
      setWsStatus('connected');
      intervalRef.current = setInterval(sendFrame, FRAME_INTERVAL_MS);
    };

    ws.onmessage = (e) => {
      try {
        const result = JSON.parse(e.data);
        const items = result.items || [];
        setDetections(items);
        drawDetections(items);
        if (items.length > 0) console.log(`[WS] Got ${items.length} detections`);
        if (onDetectionUpdate) onDetectionUpdate(result);
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err, 'url:', WS_URL);
      setWsStatus('error');
    };

    ws.onclose = (event) => {
      console.warn('WebSocket closed:', event.code, event.reason, 'url:', WS_URL);
      clearInterval(intervalRef.current);

      if (manualCloseRef.current) {
        setWsStatus('idle');
      } else if (event.code === 1000 || event.code === 1001) {
        setWsStatus('disconnected');
      } else {
        setWsStatus('error');
      }

      manualCloseRef.current = false;
      wsOpenRef.current = false;
      wsRef.current = null;
    };
  }, [sendFrame, drawDetections, onDetectionUpdate]);

  // Aktifkan Kamera Browser
  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      console.error('Camera error: getUserMedia unavailable (insecure context or unsupported browser)');
      setWsStatus('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'environment' },
        audio: false,
      });

      const video = videoRef.current;
      if (!video) return;
      const onLoadedMetadata = () => {
        video.play().catch((playError) => {
          console.error('Video play error:', playError);
          setWsStatus('error');
        });
        connectWs();
        syncOverlaySize();
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
      };

      video.addEventListener('loadedmetadata', onLoadedMetadata);
      video.srcObject = stream;
      cameraReadyRef.current = true;
      setCameraReady(true);

      if (video.readyState >= 1) {
        onLoadedMetadata();
      }
    } catch (err) {
      console.error('Camera error:', err);
      setCameraReady(false);
      setWsStatus('error');
    }
  }, [connectWs, syncOverlaySize]);

  // Hentikan Semua Jalur Komunikasi & Kamera
  const stopCamera = useCallback(() => {
    clearInterval(intervalRef.current);
    cancelAnimationFrame(animFrameRef.current);

    if (wsRef.current) {
      manualCloseRef.current = true;
      wsRef.current.close();
      wsOpenRef.current = false;
    }

    const video = videoRef.current;
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }

    const overlay = overlayRef.current;
    if (overlay) {
      const ctx = overlay.getContext('2d');
      ctx.clearRect(0, 0, overlay.width, overlay.height);
    }

    cameraReadyRef.current = false;
    manualCloseRef.current = false;
    setCameraReady(false);
    setDetections([]);
    setFps(0);
    setWsStatus('idle');
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  // Memantau perubahan ukuran layar (Resize)
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      syncOverlaySize();
      if (detections.length) drawDetections(detections);
    });
    if (videoRef.current) ro.observe(videoRef.current);
    return () => ro.disconnect();
  }, [syncOverlaySize, drawDetections, detections]);

  const statusLabel = {
    idle: { text: 'Kamera Mati', dot: 'bg-slate-500', color: 'text-slate-400' },
    connecting: { text: 'Menghubungkan AI...', dot: 'bg-amber-400 animate-pulse', color: 'text-amber-400' },
    connected: { text: `AI Live · ${fps} FPS`, dot: 'bg-emerald-500 animate-pulse', color: 'text-emerald-400' },
    disconnected: { text: 'AI Terputus', dot: 'bg-yellow-500', color: 'text-amber-400' },
    error: { text: 'Koneksi Error', dot: 'bg-rose-500', color: 'text-rose-400' },
  }[wsStatus];

  return (
    <div className="flex flex-col gap-3 w-full h-full">
      {/* Viewport Box */}
      {/* KUNCI PERBAIKAN: Menggunakan item-center & justify-center agar posisi video tidak bergeser */}
      <div className="relative bg-slate-950 rounded-2xl overflow-hidden flex-1 min-h-[260px] border border-slate-100 flex items-center justify-center">
        
        {/* Video Element — object-contain menjamin aspek rasio video tidak dicrop hancur */}
        <video
          ref={videoRef}
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-contain"
        />

        {/* Canvas Overlay — object-contain memastikan sinkronisasi kotak deteksi 100% presisi */}
        <canvas
          ref={overlayRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          style={{ objectFit: 'contain' }}
        />

        {/* Status Badge */}
        {cameraReady && (
          <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 z-20">
            <div className={`w-2 h-2 rounded-full ${statusLabel.dot}`} />
            <span className={`text-xs font-bold ${statusLabel.color}`}>{statusLabel.text}</span>
          </div>
        )}

        {/* Total Objek Counter */}
        {wsStatus === 'connected' && (
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 z-20">
            <span className="text-xs font-bold text-slate-900">{detections.length} objek</span>
          </div>
        )}

        {/* Screen Idle Overlay */}
        {!cameraReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 z-10">
            <div className="w-16 h-16 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center mb-3">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm font-medium">Tekan tombol untuk aktifkan kamera</p>
          </div>
        )}
      </div>

      {/* Hidden Processing Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Kontrol Tombol */}
      {!cameraReady ? (
        <button
          onClick={startCamera}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-900 font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
        >
          <span>▶</span> Aktifkan Kamera & AI Deteksi
        </button>
      ) : (
        <button
          onClick={stopCamera}
          className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-slate-900 font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <span>■</span> Stop Kamera
        </button>
      )}

      {/* List Hasil Deteksi */}
      {detections.length > 0 && (
        <div className="bg-white/85 rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-2 bg-slate-100 text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex justify-between">
            <span>Objek Terdeteksi</span>
            <span className="text-emerald-400">{detections.length} item</span>
          </div>
          <div className="divide-y divide-slate-800/80 max-h-36 overflow-y-auto">
            {detections.map((d, i) => (
              <div key={`${d.id}-${i}`} className="px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: getColor(d.type) }} />
                  <span className="text-sm text-slate-900 font-medium">{d.type}</span>
                </div>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded border"
                  style={{ color: getColor(d.type), borderColor: `${getColor(d.type)}50`, backgroundColor: `${getColor(d.type)}18` }}
                >
                  {d.confidence}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RealtimeDetector;