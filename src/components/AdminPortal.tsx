/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Shield, CheckCircle, Clock, AlertTriangle, FileText, Search, Filter, 
  Settings, Download, Upload, ThumbsUp, Trash, BarChart, Server, ArrowDown, ArrowUp
} from 'lucide-react';
import { Permohonan, StatusPermohonan, KEPERLUAN_SERVICES } from '../types';

interface AdminPortalProps {
  permohonanList: Permohonan[];
  onUpdatePermohonanStatus: (id: string, updateData: Partial<Permohonan>) => void;
  onDeletePermohonan: (id: string) => void;
  onImportDatabase: (data: Permohonan[]) => void;
}

export default function AdminPortal({ 
  permohonanList, 
  onUpdatePermohonanStatus, 
  onDeletePermohonan,
  onImportDatabase
}: AdminPortalProps) {
  
  // States
  const [statusFilter, setStatusFilter] = useState<'ALL' | StatusPermohonan>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected permohonan for active processing
  const [processingId, setProcessingId] = useState<string | null>(null);
  const activeProcessingItem = permohonanList.find(p => p.id === processingId);

  // Form states for processing
  const [actionStatus, setActionStatus] = useState<StatusPermohonan>('DIPROSES');
  const [statusCatatan, setStatusCatatan] = useState('');
  const [suratBalasanName, setSuratBalasanName] = useState('');
  const [shpBalasanName, setShpBalasanName] = useState('');

  // Hidden file import ref
  const dbImportInputRef = useRef<HTMLInputElement>(null);

  // Derived Statistics
  const totalSubmissions = permohonanList.length;
  const pendingCount = permohonanList.filter(p => p.status === 'PENDING').length;
  const processingCount = permohonanList.filter(p => p.status === 'DIPROSES').length;
  const completedCount = permohonanList.filter(p => p.status === 'SELESAI').length;

  // Survey scores
  const surveyItems = permohonanList.filter(p => p.surveyFilled && p.surveySkor);
  const averageSurveyScore = surveyItems.length > 0 
    ? (surveyItems.reduce((acc, curr) => acc + (curr.surveySkor || 0), 0) / surveyItems.length).toFixed(2)
    : 'N/A';

  const surveyTally = {
    4: permohonanList.filter(p => p.surveyFilled && p.surveySkor === 4).length,
    3: permohonanList.filter(p => p.surveyFilled && p.surveySkor === 3).length,
    2: permohonanList.filter(p => p.surveyFilled && p.surveySkor === 2).length,
    1: permohonanList.filter(p => p.surveyFilled && p.surveySkor === 1).length,
  };

  // Open processing dialog
  const handleOpenProcess = (item: Permohonan) => {
    setProcessingId(item.id);
    setActionStatus(item.status === 'PENDING' ? 'DIPROSES' : item.status);
    setStatusCatatan(item.statusCatatan || '');
    setSuratBalasanName(item.suratBalasanName || `Surat_Keputusan_${item.id}.pdf`);
    setShpBalasanName(item.shpBalasanName || `Peta_Delineasi_${item.id}.zip`);
  };

  // Submit processed update
  const handleSaveProcess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!processingId) return;

    const dataUpdate: Partial<Permohonan> = {
      status: actionStatus,
      statusCatatan: statusCatatan,
    };

    if (actionStatus === 'DIPROSES' && !activeProcessingItem?.tglDiproses) {
      dataUpdate.tglDiproses = new Date().toISOString();
    }

    if (actionStatus === 'SELESAI') {
      if (!activeProcessingItem?.tglDiproses) {
        dataUpdate.tglDiproses = new Date().toISOString();
      }
      dataUpdate.tglSelesai = new Date().toISOString();
      dataUpdate.suratBalasanName = suratBalasanName || `Hasil_Balasan_${processingId}.pdf`;
      dataUpdate.suratBalasanSize = '1.8 MB';
      dataUpdate.shpBalasanName = shpBalasanName || `Peta_Spasial_Final_${processingId}.zip`;
      dataUpdate.shpBalasanSize = '3.5 MB';
    }

    onUpdatePermohonanStatus(processingId, dataUpdate);
    setProcessingId(null);
  };

  // Export full JSON backup
  const handleExportDatabase = () => {
    const backupStr = JSON.stringify(permohonanList, null, 2);
    const blob = new Blob([backupStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const element = document.createElement('a');
    element.href = url;
    element.download = `BPKH10_DB_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Import JSON database backup
  const handleImportDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportDatabase(parsed);
            alert(`Sukes! Berhasil mengimpor ${parsed.length} arsip pelayanan BPKH.`);
          } else {
            alert('Format berkas backup tidak valid! Wajib berupa file array permohonan.');
          }
        } catch (error) {
          alert('Gagal mendecode file JSON! Pastikan berkas ekspor valid.');
        }
      };
      reader.readAsText(file);
    }
  };

  // Compute days difference for warning indicator
  const getRemainingDaysText = (item: Permohonan) => {
    const pengajuanTime = new Date(item.tglPengajuan).getTime();
    const nowTime = new Date().getTime();
    const daysElapsed = Math.floor((nowTime - pengajuanTime) / (1000 * 60 * 60 * 24));
    const daysLeft = item.slaEstimasiHari - daysElapsed;
    
    if (item.status === 'SELESAI') {
      return { text: 'Sudah Selesai', isWarning: false, isUrgent: false };
    }
    if (daysLeft < 0) {
      return { text: `Overdue ${Math.abs(daysLeft)} Hari`, isWarning: true, isUrgent: true };
    }
    if (daysLeft <= 2) {
      return { text: `Sisa ${daysLeft} Hari (Mendesak)`, isWarning: true, isUrgent: true };
    }
    return { text: `Sisa ${daysLeft} Hari Kerja`, isWarning: false, isUrgent: false };
  };

  // Filter list
  const filteredList = permohonanList.filter(item => {
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || item.keperluan === categoryFilter;
    const matchesSearch = 
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.namaPemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.instansi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.noSurat.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Admin Summary Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-400">Total Permohonan</span>
            <p className="text-2xl font-extrabold text-zinc-950 font-mono">{totalSubmissions}</p>
          </div>
          <span className="p-2 rounded-lg bg-zinc-100 text-zinc-600"><FileText className="w-5 h-5" /></span>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-400">Menunggu (Antrean)</span>
            <p className="text-2xl font-extrabold text-amber-600 font-mono">{pendingCount}</p>
          </div>
          <span className="p-2 rounded-lg bg-amber-50 text-amber-600"><Clock className="w-5 h-5" /></span>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-400">Sedang Overlay</span>
            <p className="text-2xl font-extrabold text-blue-600 font-mono">{processingCount}</p>
          </div>
          <span className="p-2 rounded-lg bg-blue-50 text-blue-600"><AlertTriangle className="w-5 h-5 animate-pulse" /></span>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-400">Telah Diselesaikan</span>
            <p className="text-2xl font-extrabold text-emerald-600 font-mono">{completedCount}</p>
          </div>
          <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle className="w-5 h-5" /></span>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-400">Rataan Kepuasan</span>
            <p className="text-2xl font-extrabold text-yellow-600 font-mono">{averageSurveyScore} <span className="text-xs text-zinc-400 font-normal">/ 4</span></p>
          </div>
          <span className="p-2 rounded-lg bg-yellow-50 text-yellow-600"><ThumbsUp className="w-5 h-5" /></span>
        </div>

      </div>

      {/* Main split: left chart and backup tools / right data list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: SVG statistics & Backup database configs */}
        <div className="space-y-6">
          
          {/* Custom SVG rating visualizer */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4 shadow-xs">
            <h4 className="text-xs font-bold text-zinc-950 uppercase tracking-widest border-b border-zinc-100 pb-2 flex items-center gap-1.5">
              <BarChart className="w-4 h-4 text-emerald-600" />
              Statistik Indeks Kepuasan (IKM)
            </h4>
            
            <div className="space-y-3.5 pt-1">
              {[
                { label: 'Sangat Puas (Bintang 4)', count: surveyTally[4], color: 'bg-emerald-600' },
                { label: 'Puas (Bintang 3)', count: surveyTally[3], color: 'bg-green-500' },
                { label: 'Cukup Puas (Bintang 2)', count: surveyTally[2], color: 'bg-yellow-500' },
                { label: 'Tidak Puas (Bintang 1)', count: surveyTally[1], color: 'bg-red-500' }
              ].map((item, id) => {
                const totalSurveys = surveyItems.length || 1;
                const pct = Math.round((item.count / totalSurveys) * 100);
                return (
                  <div key={id} className="text-xs space-y-1">
                    <div className="flex justify-between items-center text-[11px] text-zinc-700">
                      <span className="font-medium">{item.label}</span>
                      <strong className="font-mono text-zinc-950">{item.count} Responden ({pct}%)</strong>
                    </div>
                    <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg text-[11px] text-zinc-500 text-center leading-relaxed">
              Jumlah total responden survei terisi: <strong>{surveyItems.length}</strong> dari <strong>{completedCount}</strong> berkas tuntas.
            </div>
          </div>

          {/* Backup & Database Administration (Zero Cost serverless DB backups) */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4 shadow-xs">
            <h4 className="text-xs font-bold text-zinc-950 uppercase tracking-widest border-b border-zinc-100 pb-2 flex items-center gap-1.5">
              <Server className="w-4 h-4 text-emerald-600" />
              Konsol Pencadangan (Arsip Rp 0)
            </h4>
            
            <p className="text-[11px] text-zinc-500 leading-normal">
              Karena sistem ini dibangun tuntas serverless tanpa biaya hosting basis data bulanan, Anda bisa mendownload seluruh berkas permohonan ke dalam file cadangan lokal komputer Anda sewaktu-waktu.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExportDatabase}
                className="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-zinc-850"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor JSON
              </button>

              <button
                type="button"
                onClick={() => dbImportInputRef.current?.click()}
                className="bg-white hover:bg-zinc-50 text-zinc-700 font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-zinc-300"
              >
                <Upload className="w-3.5 h-3.5" />
                Impor JSON
              </button>
              <input
                type="file"
                ref={dbImportInputRef}
                accept=".json"
                className="hidden"
                onChange={handleImportDatabase}
              />
            </div>
          </div>

        </div>

        {/* Right Columns: Table Listing and Searches */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Filters Cockpit */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs space-y-3">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative text-xs w-full md:w-72">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Cari nama pemohon, instansi, atau ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-zinc-300 rounded-lg text-xs focus:outline-hidden"
                />
              </div>

              {/* Status selectors */}
              <div className="flex flex-wrap items-center gap-1">
                {(['ALL', 'PENDING', 'DIPROSES', 'SELESAI'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      statusFilter === st 
                        ? 'bg-zinc-900 text-white' 
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                    }`}
                  >
                    {st === 'ALL' ? 'Semua' : st}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub Filter */}
            <div className="flex items-center gap-2 border-t border-zinc-100 pt-2.5 text-xs text-zinc-650">
              <Filter className="w-3.5 h-3.5 text-zinc-400" />
              <span>Filter Keperluan:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-zinc-50 border border-zinc-300 rounded-md py-1 px-2 text-xs text-zinc-800"
              >
                <option value="ALL">Semua Jenis Keperluan</option>
                {KEPERLUAN_SERVICES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

          </div>

          {/* Incoming Applications table list */}
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-100 text-zinc-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-4">No. Registrasi & Layanan</th>
                    <th className="p-4">Pemohon & Instansi</th>
                    <th className="p-4">SLA / Sisa Hari</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150">
                  {filteredList.map((item) => {
                    const slaInfo = getRemainingDaysText(item);
                    return (
                      <tr key={item.id} className="hover:bg-zinc-50/50">
                        
                        <td className="p-4">
                          <p className="font-mono font-bold text-zinc-950 tracking-wide text-[11px]">{item.id}</p>
                          <p className="text-zinc-500 text-[10px] mt-0.5 font-medium">{item.keperluanLabel}</p>
                          <td className="p-0 text-[10px] text-zinc-400 block mt-1">Surat: {item.noSurat}</td>
                        </td>

                        <td className="p-4">
                          <p className="font-bold text-zinc-800">{item.instansi}</p>
                          <p className="text-zinc-500 text-[10px] mt-0.5">{item.namaPemohon} ({item.noHp})</p>
                        </td>

                        <td className="p-4 font-medium">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === 'SELESAI' 
                              ? 'bg-zinc-100 text-zinc-500' 
                              : slaInfo.isUrgent 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-blue-50 text-blue-700'
                          }`}>
                            {slaInfo.text}
                          </span>
                        </td>

                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-800' :
                            item.status === 'DIPROSES' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {item.status}
                          </span>
                          {item.surveyFilled && (
                            <span className="text-[9px] font-bold text-yellow-600 block mt-1">⭐ Rating: {item.surveySkor}/4</span>
                          )}
                        </td>

                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenProcess(item)}
                              className="bg-zinc-900 hover:bg-zinc-850 text-white font-semibold px-2.5 py-1.5 rounded-md text-[11px] cursor-pointer transition-colors"
                            >
                              Proses
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus permohonan milik ${item.instansi} (${item.id})?`)) {
                                  onDeletePermohonan(item.id);
                                }
                              }}
                              className="text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors cursor-pointer"
                              title="Hapus permanen berkas"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                  {filteredList.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-zinc-500">
                        Tidak ada permohonan yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

      {/* DETAILED PROCESSING DIALOG MODAL */}
      {processingId && activeProcessingItem && (
        <div id="processing-overlay" className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-900/60 backdrop-blur-3xs p-4 overflow-y-auto animate-fade-in">
          <form onSubmit={handleSaveProcess} className="bg-white rounded-xl border border-zinc-200 shadow-lg w-full max-w-lg overflow-hidden my-8">
            
            <div className="bg-zinc-900 text-white px-5 py-4 border-b border-zinc-800 flex justify-between items-center">
              <div>
                <span className="font-mono text-emerald-400 text-[10px] font-bold tracking-wider">{activeProcessingItem.id}</span>
                <h4 className="text-sm font-bold mt-0.5">Pemrosesan Dokumen & Balasan</h4>
              </div>
              <button
                type="button"
                onClick={() => setProcessingId(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              
              <div className="space-y-1">
                <span className="font-semibold text-zinc-500 block text-[10px] uppercase">PEMOHON DATA:</span>
                <p className="font-bold text-zinc-900">{activeProcessingItem.instansi} ({activeProcessingItem.namaPemohon})</p>
                <p className="text-zinc-500 font-mono">No. Surat: {activeProcessingItem.noSurat}</p>
              </div>

              {/* Status Update Chooser */}
              <div className="space-y-1.5">
                <label htmlFor="action-status" className="font-bold text-zinc-800">1. Ubah Status Pelayanan *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActionStatus('DIPROSES')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer border text-center transition-colors ${
                      actionStatus === 'DIPROSES'
                        ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    Sedang Diproses SI (Overlay)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionStatus('SELESAI')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer border text-center transition-colors ${
                      actionStatus === 'SELESAI'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    Selesai (Unggah Balasan)
                  </button>
                </div>
              </div>

              {/* Comment text area logs */}
              <div className="space-y-1.5">
                <label htmlFor="status-catatan" className="font-bold text-zinc-800">2. Catatan Petugas Teknis BPKH *</label>
                <textarea
                  id="status-catatan"
                  required
                  rows={3}
                  value={statusCatatan}
                  onChange={(e) => setStatusCatatan(e.target.value)}
                  placeholder="Contoh: Berkas Anda sudah lengkap. Tim SIG sedang melakukan proses delineasi areal tumpang-tindih...."
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs focus:outline-hidden"
                />
              </div>

              {/* PDF and SHP Response Uploads simulation (Visible only if SELESAI is selected) */}
              {actionStatus === 'SELESAI' && (
                <div className="p-4 bg-emerald-50/70 rounded-lg border border-emerald-100 space-y-3.5 animate-scale-up">
                  <span className="font-bold text-xs text-emerald-950 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Dokumen Output Balasan Resmi (Rp 0 Cloud Entry)
                  </span>

                  <div className="space-y-1.5 text-xs">
                    <label htmlFor="surat-balasan" className="font-medium text-emerald-900 block">Surat Balasan / Telaah Ditandatangani (.PDF) *</label>
                    <input
                      id="surat-balasan"
                      type="text"
                      required
                      value={suratBalasanName}
                      onChange={(e) => setSuratBalasanName(e.target.value)}
                      placeholder="Surat_Balasan_Telaah_ALS_Signed.pdf"
                      className="w-full px-3 py-1.5 border border-zinc-300 rounded-lg bg-white"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <label htmlFor="shp-balasan" className="font-medium text-emerald-900 block">Paket Peta Batas Kawasan Delineasi (.ZIP/.RAR) *</label>
                    <input
                      id="shp-balasan"
                      type="text"
                      required
                      value={shpBalasanName}
                      onChange={(e) => setShpBalasanName(e.target.value)}
                      placeholder="peta_delineasi_baku_ALS.zip"
                      className="w-full px-3 py-1.5 border border-zinc-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
              )}

            </div>

            <div className="bg-zinc-50 px-5 py-3.5 border-t border-zinc-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProcessingId(null)}
                className="bg-white hover:bg-zinc-100 text-zinc-700 font-semibold border border-zinc-300 rounded-lg px-4 py-2 hover:zinc-300 text-xs transition-colors cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="submit"
                className="bg-zinc-950 hover:bg-zinc-850 text-white font-semibold rounded-lg px-5 py-2 text-xs transition-colors cursor-pointer"
              >
                Simpan Transperansi
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
