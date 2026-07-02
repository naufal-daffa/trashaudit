import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, TrendingUp, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const operationalResponses = [
  {
    text: "Berdasarkan analisis data 7 hari terakhir, **Kelas X-C** dan **Lab Komputer** memiliki tingkat kontaminasi tertinggi dengan rasio error 45% dan 35%. Kedua ruangan ini perlu mendapat **sosialisasi ulang** tentang pemilahan sampah organik dan anorganik. Total 15-21 item per minggu ditemukan di tong yang salah.",
    action: "Rekomendasi: Jadwalkan workshop pemilahan untuk kedua ruangan minggu depan",
    stats: { problematic: "2 ruangan", error_rate: "45%", items: "36 items/minggu" }
  },
  {
    text: "**Kelas XI-IPS-2** menunjukkan peningkatan signifikan residu sebesar **52%** dalam 2 minggu terakhir. Pola ini mengindikasikan kurangnya kesadaran tentang kategori residu (sachet, styrofoam). Tingkat kepatuhan turun dari **78%** menjadi **48%**.",
    action: "Rekomendasi: Kirim reminder via WhatsApp Group kelas dan pasang poster visual di ruangan",
    stats: { increase: "+52%", compliance: "48%", trend: "Menurun" }
  },
  {
    text: "Rata-rata kontaminasi sekolah minggu ini: **8.3%** (turun dari 11.2% minggu lalu). Perbaikan terbesar dari **Kelas XII-IPA-1** dan **Perpustakaan** yang berhasil menurunkan error rate hingga 5%. Total **35 dari 38 ruangan** sudah aktif berpartisipasi.",
    action: "Apresiasi: Beri penghargaan kepada kelas XII-IPA-1 sebagai Role Model bulan ini",
    stats: { avg_contamination: "8.3%", improvement: "-2.9%", active: "35/38" }
  },
  {
    text: "Gudang penampungan mencapai kapasitas **82%** (165kg dari 200kg). Volume anorganik: **120kg** (siap dijual), Residu: **45kg** (tunggu angkut). Jadwal pengangkutan berikutnya: **Kamis, 25 Juni 2026**. Estimasi pendapatan dari anorganik: **Rp 480.000**.",
    action: "Tindakan: Konfirmasi jadwal pickup dengan vendor eksternal H-2",
    stats: { capacity: "82%", revenue: "Rp 480k", pickup: "25 Juni" }
  },
  {
    text: "Analisis pola waktu: Kontaminasi tertinggi terjadi pada **Senin pagi** (13.5%) dan **Jumat sore** (11.8%). Ruangan dengan aktivitas tinggi (Kantin, Lab) cenderung **2x lebih banyak error** dibanding kelas reguler. Periode istirahat (10:00–10:30) menyumbang **35% total kontaminasi** harian.",
    action: "Rekomendasi: Tambah pengawasan operator pada Senin pagi dan Jumat sore",
    stats: { peak_time: "Senin 10:00", error_rate: "13.5%", contribution: "35%" }
  }
];

const renderMarkdown = (text) =>
  text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
    i % 2 === 1
      ? <strong key={i} className="font-semibold text-slate-900">{part}</strong>
      : part
  );

const KoordinatorChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Halo Koordinator! Saya siap membantu Anda dengan analisis operasional dan rekomendasi tindakan. Tanyakan tentang kepatuhan kelas, kontaminasi, atau logistik gudang.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Kunci scroll body saat drawer terbuka
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', content: input, timestamp: new Date() }]);
    setInput('');
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const resp = operationalResponses[Math.floor(Math.random() * operationalResponses.length)];
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'assistant', content: resp.text, action: resp.action, stats: resp.stats, timestamp: new Date() }]);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[380px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-600 to-blue-600 p-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">TrashAudit-AI</h3>
                  <p className="text-sky-100 text-xs">Asisten Koordinator</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X className="text-white" size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 min-h-0">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl p-3 shadow-sm text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 bg-sky-500/15 rounded-full flex items-center justify-center">
                          <TrendingUp className="text-sky-500" size={12} />
                        </div>
                        <span className="text-sky-500 font-semibold text-xs">TrashAudit-AI</span>
                      </div>
                    )}

                    <p>{msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}</p>

                    {msg.action && (
                      <div className="mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-xl">
                        <div className="flex items-start gap-2">
                          <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                          <p className="text-amber-700 text-xs font-medium">{msg.action}</p>
                        </div>
                      </div>
                    )}

                    {msg.stats && (
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
                        {Object.entries(msg.stats).map(([key, value]) => (
                          <div key={key} className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-center">
                            <div className="text-sky-600 font-bold text-xs">{value}</div>
                            <div className="text-slate-400 text-[10px] capitalize mt-0.5">{key.replace(/_/g, ' ')}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <span className="text-[10px] text-slate-400 mt-2 block">
                      {msg.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-sky-500/15 rounded-full flex items-center justify-center">
                        <TrendingUp className="text-sky-500" size={12} />
                      </div>
                      <div className="flex gap-1">
                        {[0, 150, 300].map(delay => (
                          <div key={delay} className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 bg-white border-t border-slate-100 flex-shrink-0">
              <div className="flex gap-1.5 mb-2.5 overflow-x-auto pb-0.5 scrollbar-hide">
                {['Ruangan paling bermasalah?', 'Prioritas tindakan hari ini?', 'Kapasitas gudang aman?', 'Tren kontaminasi minggu ini?'].map(s => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="flex-shrink-0 text-[10px] px-2.5 py-1 bg-sky-50 border border-sky-200 text-sky-700 rounded-full font-medium hover:bg-sky-100 transition-colors whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Tanya tentang kepatuhan, kontaminasi..."
                  className="flex-1 px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 disabled:from-slate-200 disabled:to-slate-200 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all flex-shrink-0"
                >
                  <Send className="text-white" size={17} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="fab"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 rounded-full shadow-2xl shadow-sky-500/30 flex items-center justify-center z-30"
          >
            <MessageCircle className="text-white" size={26} />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default KoordinatorChatbot;
