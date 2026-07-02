import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, LogIn, Leaf, ArrowRight, Eye, EyeOff } from 'lucide-react';
import api from '../utils/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      localStorage.setItem('token', response.data.access_token);
      const profileRes = await api.get('/auth/me');
      const userRole = profileRes.data.role.toLowerCase();
      localStorage.setItem('user', JSON.stringify(profileRes.data));

      if (userRole === 'operator') navigate('/dashboard/operator');
      else if (userRole === 'koordinator') navigate('/dashboard/koordinator');
      else if (userRole === 'kepsek') navigate('/dashboard/kepsek');
      else navigate('/');

    } catch (err) {
      if (err.response) {
        // Server merespons — credential salah atau forbidden
        const status = err.response.status;
        if (status === 401 || status === 403) {
          setError('Username atau password salah. Silakan coba lagi.');
        } else {
          setError(`Server error (${status}). Coba beberapa saat lagi.`);
        }
      } else {
        // Backend tidak bisa dijangkau — fallback mode demo
        console.warn('Backend tidak tersedia, menggunakan mode demo');
        const mockRoles = ['operator', 'koordinator', 'kepsek'];
        let roleToUse = username.toLowerCase();
        if (!mockRoles.includes(roleToUse)) {
          setError('Backend tidak tersedia dan username tidak dikenal sebagai role demo.');
          setLoading(false);
          return;
        }
        localStorage.setItem('token', 'mock-token');
        localStorage.setItem('user', JSON.stringify({ username, role: roleToUse, full_name: username }));
        navigate(`/dashboard/${roleToUse}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-emerald-400/10 blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-teal-400/8 blur-[140px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-4 shadow-xl shadow-emerald-500/25">
            <Leaf size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">TrashAudit-AI</h1>
          <p className="text-slate-500 text-sm mt-1">Platform Manajemen Sampah Cerdas</p>
        </div>

        {/* Card */}
        <div className="card p-7">
          <h2 className="text-base font-bold text-slate-800 mb-6">Masuk ke Akun</h2>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl text-sm mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User size={15} className="text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="operator / koordinator / kepsek"
                  className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Kata Sandi</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock size={15} className="text-slate-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white btn-primary mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Memproses...</>
                : <><LogIn size={16} /> Masuk ke Dashboard <ArrowRight size={14} className="ml-auto opacity-60" /></>
              }
            </button>
          </form>
        </div>

        {/* Demo hint */}
        {/* <div className="text-center mt-5 space-y-1">
          <p className="text-slate-400 text-xs">Akun demo:</p>
          <div className="flex flex-col gap-0.5">
            {[
              ['operator',    'operator123'],
              ['koordinator', 'koordinator123'],
              ['kepsek',      'kepsek123'],
            ].map(([u, p]) => (
              <p key={u} className="text-[11px] text-slate-500">
                <span className="font-mono text-slate-700">{u}</span>
                <span className="text-slate-400"> / </span>
                <span className="font-mono text-slate-600">{p}</span>
              </p>
            ))}
          </div>
        </div> */}
      </motion.div>
    </div>
  );
};

export default Login;
