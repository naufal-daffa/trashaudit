import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Loader2, Calendar, BarChart3, PackageOpen, Recycle, Filter, X, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api/v1';

// ── Dummy data — tampil saat API kosong/error ─────────────────────────────────
const DUMMY_WEEKLY = [
  { id:1,  ruangan:'201', warna_tong:'hijau',  kondisi_awal_berat:12.5, kondisi_pemilahan_organik:8,  kondisi_pemilahan_anorganik:1, kondisi_pemilahan_residu:0, contamination_count:1, timestamp:'2026-06-23T07:45:00', week_number:26, year:2026 },
  { id:2,  ruangan:'202', warna_tong:'pink',   kondisi_awal_berat:8.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:6, kondisi_pemilahan_residu:2, contamination_count:2, timestamp:'2026-06-23T08:10:00', week_number:26, year:2026 },
  { id:3,  ruangan:'203', warna_tong:'kuning', kondisi_awal_berat:5.5,  kondisi_pemilahan_organik:1,  kondisi_pemilahan_anorganik:0, kondisi_pemilahan_residu:4, contamination_count:1, timestamp:'2026-06-23T08:35:00', week_number:26, year:2026 },
  { id:4,  ruangan:'204', warna_tong:'hijau',  kondisi_awal_berat:10.0, kondisi_pemilahan_organik:7,  kondisi_pemilahan_anorganik:0, kondisi_pemilahan_residu:0, contamination_count:0, timestamp:'2026-06-23T09:00:00', week_number:26, year:2026 },
  { id:5,  ruangan:'205', warna_tong:'pink',   kondisi_awal_berat:7.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:5, kondisi_pemilahan_residu:1, contamination_count:1, timestamp:'2026-06-24T07:50:00', week_number:26, year:2026 },
  { id:6,  ruangan:'206', warna_tong:'hijau',  kondisi_awal_berat:13.5, kondisi_pemilahan_organik:9,  kondisi_pemilahan_anorganik:2, kondisi_pemilahan_residu:0, contamination_count:2, timestamp:'2026-06-24T08:15:00', week_number:26, year:2026 },
  { id:7,  ruangan:'207', warna_tong:'kuning', kondisi_awal_berat:6.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:1, kondisi_pemilahan_residu:5, contamination_count:1, timestamp:'2026-06-24T08:40:00', week_number:26, year:2026 },
  { id:8,  ruangan:'208', warna_tong:'pink',   kondisi_awal_berat:9.0,  kondisi_pemilahan_organik:2,  kondisi_pemilahan_anorganik:4, kondisi_pemilahan_residu:3, contamination_count:5, timestamp:'2026-06-24T09:05:00', week_number:26, year:2026 },
  { id:9,  ruangan:'209', warna_tong:'hijau',  kondisi_awal_berat:8.5,  kondisi_pemilahan_organik:6,  kondisi_pemilahan_anorganik:4, kondisi_pemilahan_residu:0, contamination_count:4, timestamp:'2026-06-25T07:55:00', week_number:26, year:2026 },
  { id:10, ruangan:'210', warna_tong:'kuning', kondisi_awal_berat:11.0, kondisi_pemilahan_organik:2,  kondisi_pemilahan_anorganik:0, kondisi_pemilahan_residu:8, contamination_count:2, timestamp:'2026-06-25T08:20:00', week_number:26, year:2026 },
  { id:11, ruangan:'211', warna_tong:'hijau',  kondisi_awal_berat:7.5,  kondisi_pemilahan_organik:5,  kondisi_pemilahan_anorganik:5, kondisi_pemilahan_residu:0, contamination_count:5, timestamp:'2026-06-25T08:45:00', week_number:26, year:2026 },
  { id:12, ruangan:'212', warna_tong:'pink',   kondisi_awal_berat:6.5,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:3, kondisi_pemilahan_residu:6, contamination_count:6, timestamp:'2026-06-25T09:10:00', week_number:26, year:2026 },
  { id:13, ruangan:'213', warna_tong:'kuning', kondisi_awal_berat:9.5,  kondisi_pemilahan_organik:3,  kondisi_pemilahan_anorganik:2, kondisi_pemilahan_residu:7, contamination_count:5, timestamp:'2026-06-26T07:48:00', week_number:26, year:2026 },
  { id:14, ruangan:'214', warna_tong:'hijau',  kondisi_awal_berat:8.0,  kondisi_pemilahan_organik:4,  kondisi_pemilahan_anorganik:7, kondisi_pemilahan_residu:0, contamination_count:7, timestamp:'2026-06-26T08:12:00', week_number:26, year:2026 },
  { id:15, ruangan:'215', warna_tong:'pink',   kondisi_awal_berat:7.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:3, kondisi_pemilahan_residu:8, contamination_count:8, timestamp:'2026-06-26T08:38:00', week_number:26, year:2026 },
  { id:16, ruangan:'201', warna_tong:'pink',   kondisi_awal_berat:9.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:7, kondisi_pemilahan_residu:0, contamination_count:0, timestamp:'2026-06-27T07:42:00', week_number:26, year:2026 },
  { id:17, ruangan:'202', warna_tong:'kuning', kondisi_awal_berat:6.0,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:0, kondisi_pemilahan_residu:6, contamination_count:0, timestamp:'2026-06-27T08:05:00', week_number:26, year:2026 },
  { id:18, ruangan:'203', warna_tong:'hijau',  kondisi_awal_berat:11.0, kondisi_pemilahan_organik:8,  kondisi_pemilahan_anorganik:0, kondisi_pemilahan_residu:0, contamination_count:0, timestamp:'2026-06-27T08:28:00', week_number:26, year:2026 },
  { id:19, ruangan:'204', warna_tong:'pink',   kondisi_awal_berat:7.5,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:5, kondisi_pemilahan_residu:2, contamination_count:2, timestamp:'2026-06-27T08:52:00', week_number:26, year:2026 },
  { id:20, ruangan:'205', warna_tong:'kuning', kondisi_awal_berat:5.5,  kondisi_pemilahan_organik:0,  kondisi_pemilahan_anorganik:1, kondisi_pemilahan_residu:4, contamination_count:1, timestamp:'2026-06-27T09:15:00', week_number:26, year:2026 },
];

const OperatorWeeklyData = () => {
  const [weeklyData, setWeeklyData] = useState(DUMMY_WEEKLY);
  const [refreshing, setRefreshing] = useState(true);
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(true);
  
  // Filter & Sort states
  const [filters, setFilters] = useState({
    ruangan: '',
    warna: '' // '', 'hijau', 'pink', 'kuning'
  });
  const [sortConfig, setSortConfig] = useState({
    key: 'timestamp', // 'timestamp', 'contamination_count'
    direction: 'desc' // 'asc', 'desc'
  });
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // 10 rows per page
  
  useEffect(() => {
    fetchWeeklyData();
  }, []);
  
  const fetchWeeklyData = async () => {
    setRefreshing(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_BASE}/waste/operator/weekly`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = response.data.data || response.data || [];
      if (data.length === 0) {
        setWeeklyData(DUMMY_WEEKLY);
        setIsDemo(true);
      } else {
        setWeeklyData(data);
        setIsDemo(false);
      }
    } catch (err) {
      console.error('[WeeklyData] Error:', err);
      setWeeklyData(DUMMY_WEEKLY);
      setIsDemo(true);
    } finally {
      setRefreshing(false);
    }
  };
  
  // Filter & Sort logic
  const filteredAndSortedData = useMemo(() => {
    let result = [...weeklyData];
    
    // Apply filters
    if (filters.ruangan) {
      result = result.filter(item => 
        item.ruangan.toLowerCase().includes(filters.ruangan.toLowerCase())
      );
    }
    
    if (filters.warna) {
      result = result.filter(item => 
        item.warna_tong.toLowerCase() === filters.warna.toLowerCase()
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let aValue, bValue;
      
      if (sortConfig.key === 'timestamp') {
        aValue = new Date(a.timestamp).getTime();
        bValue = new Date(b.timestamp).getTime();
      } else if (sortConfig.key === 'contamination_count') {
        aValue = a.contamination_count || 0;
        bValue = b.contamination_count || 0;
      }
      
      if (sortConfig.direction === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });
    
    return result;
  }, [weeklyData, filters, sortConfig]);
  
  // Get unique ruangan for filter dropdown
  const uniqueRuangan = useMemo(() => {
    const ruanganSet = new Set(weeklyData.map(item => item.ruangan));
    return Array.from(ruanganSet).sort();
  }, [weeklyData]);
  
  // Handle sort
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };
  
  // Reset filters
  const resetFilters = () => {
    setFilters({ ruangan: '', warna: '' });
    setSortConfig({ key: 'timestamp', direction: 'desc' });
    setCurrentPage(1); // Reset to first page
  };
  
  const hasActiveFilters = filters.ruangan || filters.warna;
  
  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredAndSortedData.slice(startIndex, endIndex);
  
  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortConfig]);
  
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };
  
  // Calculate summary from filtered data
  const totalRecords = filteredAndSortedData.length;
  const totalBerat = filteredAndSortedData.reduce((sum, item) => sum + (item.kondisi_awal_berat || 0), 0);
  const totalPieces = filteredAndSortedData.reduce((sum, item) => {
    return sum + (item.kondisi_pemilahan_organik || 0) + 
                 (item.kondisi_pemilahan_anorganik || 0) + 
                 (item.kondisi_pemilahan_residu || 0);
  }, 0);
  const totalContamination = filteredAndSortedData.reduce((sum, item) => sum + (item.contamination_count || 0), 0);
  
  return (
    <div className="max-w-7xl mx-auto pb-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Data Mingguan Saya</h1>
        <p className="text-slate-400 text-sm mt-1">Rekap data sampah yang Anda kelola minggu ini</p>
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {isDemo && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/15 border border-amber-500/30 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs text-amber-400 font-semibold">Data Demo — belum terhubung ke server</span>
            </div>
          )}
          {refreshing && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg">
              <Loader2 size={12} className="text-slate-400 animate-spin" />
              <span className="text-xs text-slate-400">Memuat data terbaru...</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Total Tong</p>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <PackageOpen size={16} className="text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{totalRecords}</p>
          <p className="text-xs text-slate-500 mt-1">Record minggu ini</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Total Berat</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <BarChart3 size={16} className="text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{totalBerat.toFixed(1)}</p>
          <p className="text-xs text-slate-500 mt-1">Kilogram</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Total Pieces</p>
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <Recycle size={16} className="text-violet-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{totalPieces}</p>
          <p className="text-xs text-slate-500 mt-1">Item dipilah</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm font-medium">Kontaminasi</p>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
              <AlertCircle size={16} className="text-rose-400" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-400">{totalContamination}</p>
          <p className="text-xs text-slate-500 mt-1">Item salah tong</p>
        </motion.div>
      </div>
      
      {/* Filters & Controls */}
      {weeklyData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="card p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-emerald-400" />
              <h3 className="text-slate-900 font-semibold">Filter & Urutkan</h3>
            </div>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
              >
                <X size={14} /> Reset
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filter by Ruangan */}
            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-2">Ruangan</label>
              <select
                value={filters.ruangan}
                onChange={(e) => setFilters(prev => ({ ...prev, ruangan: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Semua Ruangan</option>
                {uniqueRuangan.map(ruangan => (
                  <option key={ruangan} value={ruangan}>{ruangan}</option>
                ))}
              </select>
            </div>
            
            {/* Filter by Warna */}
            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-2">Warna Tong</label>
              <div className="flex gap-2">
                {['', 'hijau', 'pink', 'kuning'].map(warna => (
                  <button
                    key={warna}
                    onClick={() => setFilters(prev => ({ ...prev, warna }))}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold capitalize transition-all ${
                      filters.warna === warna
                        ? warna === 'hijau'
                          ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/30'
                          : warna === 'pink'
                          ? 'bg-rose-500 text-slate-900 shadow-lg shadow-rose-500/30'
                          : warna === 'kuning'
                          ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/30'
                          : 'bg-slate-200 text-slate-900 shadow-lg'
                        : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {warna || 'Semua'}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Sort Controls */}
            <div>
              <label className="block text-slate-400 text-xs font-semibold mb-2">Urutkan</label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSort('timestamp')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    sortConfig.key === 'timestamp'
                      ? 'bg-blue-500 text-slate-900 shadow-lg shadow-blue-500/30'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <Calendar size={14} />
                  Tanggal
                  {sortConfig.key === 'timestamp' && (
                    sortConfig.direction === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />
                  )}
                </button>
                <button
                  onClick={() => handleSort('contamination_count')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    sortConfig.key === 'contamination_count'
                      ? 'bg-rose-500 text-slate-900 shadow-lg shadow-rose-500/30'
                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <AlertCircle size={14} />
                  Kontaminasi
                  {sortConfig.key === 'contamination_count' && (
                    sortConfig.direction === 'desc' ? <ArrowDown size={12} /> : <ArrowUp size={12} />
                  )}
                </button>
              </div>
            </div>
          </div>
          
          {/* Active Filters Badge */}
          {hasActiveFilters && (
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-slate-500">Filter aktif:</span>
              {filters.ruangan && (
                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md">
                  Ruangan: {filters.ruangan}
                </span>
              )}
              {filters.warna && (
                <span className={`px-2 py-1 rounded-md capitalize ${
                  filters.warna === 'hijau' ? 'bg-emerald-500/20 text-emerald-400' :
                  filters.warna === 'pink' ? 'bg-rose-500/20 text-rose-400' :
                  'bg-amber-500/20 text-amber-400'
                }`}>
                  Warna: {filters.warna}
                </span>
              )}
            </div>
          )}
        </motion.div>
      )}
      
      {/* Empty State */}
      {!refreshing && weeklyData.length === 0 && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
            <Calendar size={32} className="text-slate-500" />
          </div>
          <p className="text-slate-900 font-semibold text-lg mb-2">Belum Ada Data</p>
          <p className="text-slate-400 text-sm">Anda belum memproses sampah minggu ini</p>
        </div>
      )}
      
      {/* No Results After Filter */}
      {weeklyData.length > 0 && filteredAndSortedData.length === 0 && (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
            <Filter size={32} className="text-slate-500" />
          </div>
          <p className="text-slate-900 font-semibold text-lg mb-2">Tidak Ada Data</p>
          <p className="text-slate-400 text-sm mb-4">Filter tidak menemukan data yang sesuai</p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-600 text-slate-900 text-sm font-semibold rounded-lg transition-colors"
          >
            Reset Filter
          </button>
        </div>
      )}
      
      {/* Data Table */}
      {filteredAndSortedData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Detail Record Mingguan</h3>
              <p className="text-sm text-slate-400 mt-1">
                Menampilkan {filteredAndSortedData.length} dari {weeklyData.length} data
              </p>
            </div>
          </div>
          
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">
                      <button 
                        onClick={() => handleSort('timestamp')}
                        className="flex items-center gap-1 hover:text-slate-900 transition-colors"
                      >
                        Waktu
                        {sortConfig.key === 'timestamp' && (
                          sortConfig.direction === 'desc' ? <ArrowDown size={14} /> : <ArrowUp size={14} />
                        )}
                      </button>
                    </th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Ruangan</th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200">Warna</th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200 text-center">Berat (kg)</th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200 text-center">🟢 Organik</th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200 text-center">🔴 Anorganik</th>
                    <th className="p-3 font-semibold text-slate-700 border-r border-slate-200 text-center">🟡 Residu</th>
                    <th className="p-3 font-semibold text-slate-700 text-center">
                      <button 
                        onClick={() => handleSort('contamination_count')}
                        className="flex items-center gap-1 mx-auto hover:text-slate-900 transition-colors"
                      >
                        ⚠️ Kontaminasi
                        {sortConfig.key === 'contamination_count' && (
                          sortConfig.direction === 'desc' ? <ArrowDown size={14} /> : <ArrowUp size={14} />
                        )}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paginatedData.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 text-slate-700 border-r border-slate-200">
                        {new Date(record.timestamp).toLocaleString('id-ID', { 
                          day: '2-digit', 
                          month: 'short', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </td>
                      <td className="p-3 text-slate-900 font-bold border-r border-slate-200">{record.ruangan}</td>
                      <td className="p-3 border-r border-slate-200">
                        <span className="text-slate-900 font-semibold capitalize">{record.warna_tong}</span>
                      </td>
                      <td className="p-3 text-emerald-400 font-bold text-center border-r border-slate-200">
                        {record.kondisi_awal_berat?.toFixed(1)}
                      </td>
                      <td className="p-3 text-slate-900 font-mono text-center border-r border-slate-200">
                        {record.kondisi_pemilahan_organik || 0}
                      </td>
                      <td className="p-3 text-slate-900 font-mono text-center border-r border-slate-200">
                        {record.kondisi_pemilahan_anorganik || 0}
                      </td>
                      <td className="p-3 text-slate-900 font-mono text-center border-r border-slate-200">
                        {record.kondisi_pemilahan_residu || 0}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          record.contamination_count > 0 
                            ? 'bg-rose-500/20 text-rose-400' 
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {record.contamination_count || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between px-2">
              <div className="text-sm text-slate-400">
                Menampilkan {startIndex + 1}-{Math.min(endIndex, filteredAndSortedData.length)} dari {filteredAndSortedData.length} data
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 flex items-center justify-center text-slate-900 transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                
                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                    // Show first, last, current, and adjacent pages
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={`w-9 h-9 rounded-lg font-semibold text-sm transition-all ${
                            currentPage === page
                              ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/30'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return <span key={page} className="text-slate-600 px-1">...</span>;
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 flex items-center justify-center text-slate-900 transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default OperatorWeeklyData;
