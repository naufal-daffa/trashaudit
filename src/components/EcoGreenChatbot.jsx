import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const mockResponses = [
  {
    text: "Berdasarkan data real-time sistem TrashAudit-AI, sekolah telah berhasil menyelamatkan **4.34 ton** sampah dari TPA dalam 6 bulan terakhir. Tingkat kemurnian plastik mencapai **90%** dengan compliance rate **88.5%**. Program ini setara dengan mengurangi **7.15 ton emisi CO₂**, atau setara dengan menanam 300 pohon.",
    stats: { waste: "4.34 ton", purity: "90%", carbon: "7.15 ton CO₂" }
  },
  {
    text: "Pencapaian luar biasa! Total **35 dari 38 ruangan** aktif berpartisipasi dalam program pemilahan. Tingkat kepatuhan meningkat **12%** dalam 3 bulan terakhir, dengan kontaminasi menurun **60%**. Kelas XII-A dan Lab IPA-1 menjadi role model dengan skor kepatuhan **98%** dan **96%**.",
    stats: { rooms: "35/38", improvement: "+12%", contamination: "-60%" }
  },
  {
    text: "Data analitik menunjukkan komposisi sampah: **42% organik** (1,823 kg), **33% anorganik** (1,430 kg), dan **25% residu** (1,090 kg). Reduksi sampah residu ke TPA mencapai **42.2%**, melampaui target Adiwiyata sebesar 40%. Proyeksi pencapaian Zero Waste pada **Q4 2026** sangat memungkinkan.",
    stats: { organic: "42%", reduction: "42.2%", target: "Q4 2026" }
  },
  {
    text: "Program edukasi berbasis AI telah meningkatkan akurasi pemilahan dari **82%** menjadi **94%** dalam 6 bulan. Total **4,343 kg** sampah telah dipilah dengan teknologi computer vision. Bank sampah sekolah mencatat peningkatan pendapatan **45%** dari penjualan material anorganik berkualitas tinggi.",
    stats: { accuracy: "82% → 94%", processed: "4.34 ton", revenue: "+45%" }
  }
];

const renderMarkdown = (text) =>
  text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
    i % 2 === 1
      ? <strong key={i} className="font-semibold text-slate-900">{part}</strong>
      : part
  );

const EcoGreenChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Selamat datang di TrashAudit-AI! Saya siap membantu Anda menganalisis data keberlanjutan sekolah. Tanyakan apa saja tentang program pengelolaan sampah.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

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
    const resp = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'assistant', content: resp.text, stats: resp.stats, timestamp: new Date() }]);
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
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <Leaf className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">TrashAudit-AI</h3>
                  <p className="text-emerald-100 text-xs">Asisten Keberlanjutan Sekolah</p>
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
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 bg-emerald-500/15 rounded-full flex items-center justify-center">
                          <Leaf className="text-emerald-500" size={12} />
                        </div>
                        <span className="text-emerald-500 font-semibold text-xs">TrashAudit-AI</span>
                      </div>
                    )}

                    <p>{msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}</p>

                    {msg.stats && (
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
                        {Object.entries(msg.stats).map(([key, value]) => (
                          <div key={key} className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-center">
                            <div className="text-emerald-600 font-bold text-xs">{value}</div>
                            <div className="text-slate-400 text-[10px] capitalize mt-0.5">{key}</div>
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
                      <div className="w-5 h-5 bg-emerald-500/15 rounded-full flex items-center justify-center">
                        <Leaf className="text-emerald-500" size={12} />
                      </div>
                      <div className="flex gap-1">
                        {[0, 150, 300].map(delay => (
                          <div key={delay} className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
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
                {['Sudah hemat berapa pohon?', 'Siap Adiwiyata?', 'Dampak CO₂ program ini?', 'Komposisi sampah periode ini?'].map(s => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="flex-shrink-0 text-[10px] px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full font-medium hover:bg-emerald-100 transition-colors whitespace-nowrap"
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
                  placeholder="Tanyakan tentang data keberlanjutan..."
                  className="flex-1 px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-200 disabled:to-slate-200 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all flex-shrink-0"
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
            className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-full shadow-2xl shadow-emerald-500/30 flex items-center justify-center z-30"
          >
            <MessageCircle className="text-white" size={26} />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default EcoGreenChatbot;
