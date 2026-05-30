/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  FileText, Upload, CheckCircle, Search, Compass, AlertCircle, 
  MapPin, Clock, Calendar, ShieldCheck, Download, Star, Sparkles, Send, Info
} from 'lucide-react';
import { Permohonan, KEPERLUAN_SERVICES, StatusPermohonan } from '../types';

interface UserPortalProps {
  onAddPermohonan: (p: Omit<Permohonan, 'id' | 'tglPengajuan' | 'status' | 'statusCatatan' | 'surveyFilled' | 'tglEstimasiSelesai'>) => string;
  permohonanList: Permohonan[];
  onFillSurvey: (id: string, skor: number, komentar: string) => void;
}

export default function UserPortal({ onAddPermohonan, permohonanList, onFillSurvey }: UserPortalProps) {
  // Navigation tabs for User Portal: 'register' or 'track'
  const [activeSubTab, setActiveSubTab] = useState<'register' | 'track'>('register');
  
  // Registration Form State
  const [nama, setNama] = useState('');
  const [instansi, setInstansi] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [keperluan, setKeperluan] = useState<'cek_status' | 'peta_kawasan' | 'analisis_fungsi' | 'perubahan_kawasan' | 'penutupan_lahan' | 'data_geospasial' | 'tora_pptpkh'>('cek_status');
  const [noSurat, setNoSurat] = useState('');
  
  // Custom File States
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [shpFile, setShpFile] = useState<File | null>(null);
  const [pdfDragging, setPdfDragging] = useState(false);
  const [shpDragging, setShpDragging] = useState(false);
  
  // Refs
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const shpInputRef = useRef<HTMLInputElement>(null);

  // Status flags
  const [registrationSuccessId, setRegistrationSuccessId] = useState<string | null>(null);
  const [trackSearchQuery, setTrackSearchQuery] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  
  // Active tracking item
  const selectedTrackItem = permohonanList.find(x => x.id === selectedTrackId);

  // Survey Form Local State
  const [surveySkor, setSurveySkor] = useState<number>(4);
  const [surveyKomentar, setSurveyKomentar] = useState('');
  const [surveyFinishedId, setSurveyFinishedId] = useState<string | null>(null);

  // Selected Service SLA Context
  const selectedConfig = KEPERLUAN_SERVICES.find(s => s.value === keperluan)!;

  // Handle Drag Events for PDF
  const handlePdfDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setPdfDragging(true);
  };
  const handlePdfDragLeave = () => {
    setPdfDragging(false);
  };
  const handlePdfDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setPdfDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setPdfFile(file);
      } else {
        alert('Format salah! Dokumen surat permohonan wajib berupa berkas PDF.');
      }
    }
  };

  // Handle Drag Events for RAR/ZIP SHP
  const handleShpDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setShpDragging(true);
  };
  const handleShpDragLeave = () => {
    setShpDragging(false);
  };
  const handleShpDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setShpDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const isCompressed = file.name.endsWith('.rar') || file.name.endsWith('.zip') || file.name.endsWith('.7z');
      if (isCompressed) {
        setShpFile(file);
      } else {
        alert('Format salah! Berkas peta SHP wajib dibungkus dalam RAR atau ZIP.');
      }
    }
  };

  // Submit Application handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !instansi || !email || !noHp || !alamat || !noSurat) {
      alert('Harap lengkapi semua isian formulir data pemohon.');
      return;
    }
    if (!pdfFile) {
      alert('Anda wajib melampirkan file Surat Permohonan resmi (format PDF).');
      return;
    }
    if (!shpFile) {
      alert('Anda wajib melampirkan berkas peta spasial SHP (format RAR/ZIP).');
      return;
    }

    const formatSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const newId = onAddPermohonan({
      namaPemohon: nama,
      instansi,
      email,
      noHp,
      alamat,
      keperluan,
      keperluanLabel: selectedConfig.label,
      noSurat,
      slaEstimasiHari: selectedConfig.slaDays,
      suratPermohonanName: pdfFile.name,
      suratPermohonanSize: formatSize(pdfFile.size || 1250000),
      shpFileName: shpFile.name,
      shpFileSize: formatSize(shpFile.size || 3400000)
    });

    setRegistrationSuccessId(newId);
    
    // Clear state
    setNama('');
    setInstansi('');
    setEmail('');
    setNoHp('');
    setAlamat('');
    setNoSurat('');
    setPdfFile(null);
    setShpFile(null);
  };

  // Run File Download trigger (simulated file creation)
  const handleDownloadFile = (fileName: string, type: string) => {
    const fileContent = `--- DOKUMEN RESMI BPKH WILAYAH X ---\n\nKategori Dokumen: ${type}\nNama Dokumen: ${fileName}\n\nBerita Acara ini telah dideklarasikan secara digital oleh Balai Pemantapan Kawasan Hutan Wilayah X (Samarinda).\nMasa Berlaku: Selamanya sesuai dengan data spasial terlampir.\nAtas perhatian Bapak/Ibu pemohon data, disajikan data ini untuk kemudahan pelayanan.\n\nDicetak pada: ${new Date().toLocaleDateString('id-ID')}\nStatus Keamanan: Dokumen Terbuka Publik Terverifikasi (0 Rupiah).`;
    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const element = document.createElement('a');
    element.href = URL.createObjectURL(blob);
    element.download = fileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Finish satisfaction survey submitter
  const submitSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrackId) return;
    onFillSurvey(selectedTrackId, surveySkor, surveyKomentar);
    setSurveyFinishedId(selectedTrackId);
    setSurveyKomentar('');
    setSurveySkor(4);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner / Navigation Header */}
      <div className="bg-emerald-50/60 p-5 rounded-xl border border-emerald-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-[#064E3B] flex items-center gap-1.5 font-sans">
            <Compass className="w-4 h-4 text-[#059669]" />
            SIPANDU BPKH X Jayapura
          </h2>
          <p className="text-xs text-emerald-800 mt-1 max-w-2xl leading-relaxed font-normal">
            Selamat datang di SIP BPKH X JAYAPURA (Sistem Informasi Pelayanan Terpadu). Silakan ajukan analisis tata spasial kawasan hutan atau lacak permohonan aktif Anda secara transparan.
          </p>
        </div>
        <div className="bg-white p-1 rounded-xl border border-emerald-100/60 flex gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('register');
              setRegistrationSuccessId(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeSubTab === 'register' ? 'bg-[#064E3B] text-white shadow-xs' : 'text-slate-600 hover:text-[#064E3B]'
            }`}
          >
            Buat Permohonan Baru
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('track');
              if (permohonanList.length > 0 && !selectedTrackId) {
                // Auto-select latest for helper
                setSelectedTrackId(permohonanList[permohonanList.length - 1].id);
              }
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              activeSubTab === 'track' ? 'bg-[#064E3B] text-white shadow-xs' : 'text-slate-600 hover:text-[#064E3B]'
            }`}
          >
            Lacak Status Permohonan
          </button>
        </div>
      </div>

      {activeSubTab === 'register' ? (
        registrationSuccessId ? (
          /* Successful registration screen */
          <div className="bg-white border border-emerald-100 rounded-2xl shadow-sm p-8 text-center max-w-2xl mx-auto space-y-6 animate-scale-up">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                Pendaftaran Sukses!
              </span>
              <h3 className="text-xl font-bold text-zinc-950 mt-1">Permohonan Anda Berhasil Terkirim</h3>
              <p className="text-xs text-zinc-600 max-w-md mx-auto leading-normal">
                Sistem Informasi Pelayanan otomatis menerbitkan nomor pendaftaran unik Anda. Harap simpan nomor ini untuk melacak status dokumen balasan atau peta spasial.
              </p>
            </div>

            <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2 max-w-md mx-auto">
              <p className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase">Nomor Registrasi/Pelacakan:</p>
              <p className="font-mono text-2xl font-bold text-forest-700 tracking-wider bg-white border border-zinc-200 py-2 rounded-lg">
                {registrationSuccessId}
              </p>
              <p className="text-[11px] text-forest-600 font-medium">Est. Waktu Penyelesaian: <strong>{selectedConfig.slaDays} Hari Kerja</strong></p>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setRegistrationSuccessId(null);
                }}
                className="bg-white hover:bg-zinc-50 text-zinc-700 font-medium text-xs px-4 py-2.5 rounded-lg border border-zinc-300 transition-colors cursor-pointer"
              >
                Buat Permohonan Lain
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTrackId(registrationSuccessId);
                  setTrackSearchQuery(registrationSuccessId);
                  setActiveSubTab('track');
                  setRegistrationSuccessId(null);
                }}
                className="bg-forest-700 hover:bg-[#064E3B] text-white font-bold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Lacak Progress Surat
              </button>
            </div>
          </div>
        ) : (
          /* Submission Form */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Hand: service descriptions */}
            <div className="space-y-4">
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
                <h3 className="text-xs font-bold text-zinc-950 uppercase tracking-widest border-b border-zinc-100 pb-2.5">
                  Daftar Pilihan Pelayanan BPKH
                </h3>
                <div className="space-y-3">
                  {KEPERLUAN_SERVICES.map((s) => {
                    const isSelected = keperluan === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setKeperluan(s.value)}
                        className={`w-full text-left p-3.5 rounded-lg border text-xs transition-all cursor-pointer flex flex-col gap-1.5 ${
                          isSelected 
                            ? 'bg-forest-50/70 border-forest-600/60 ring-1 ring-forest-500' 
                            : 'bg-white border-zinc-200 hover:bg-zinc-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`font-semibold ${isSelected ? 'text-forest-900' : 'text-zinc-800'}`}>
                            {s.label}
                          </span>
                          <span className={`font-mono text-[10px] px-2 py-0.5 rounded font-bold ${
                            isSelected ? 'bg-forest-200/80 text-forest-900' : 'bg-zinc-100 text-zinc-600'
                          }`}>
                            {s.slaDays} Hari Kerja
                          </span>
                        </div>
                        <p className={`leading-relaxed ${isSelected ? 'text-forest-700' : 'text-zinc-500'}`}>
                          {s.deskripsi}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Informational warning */}
              <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2 text-xs text-zinc-600">
                <p className="font-semibold text-zinc-950 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-sky-600 shrink-0" />
                  Alur Zero-Cost Secara Digital
                </p>
                <p className="leading-snug">
                  Melalui digitalisasi mandiri ini, BPKH telah menghemat jutaan rupiah biaya operasional pengiriman pos fisik. Surat dan file SHP terkirim real-time agar admin mengolahnya tanpa menunda.
                </p>
              </div>
            </div>

            {/* Middle and Right: Multi column submission form */}
            <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white border border-zinc-200 rounded-xl p-6 space-y-6">
              
              <div className="border-b border-zinc-100 pb-3">
                <h3 className="text-sm font-bold text-zinc-950">Isi Formulir Permohonan Layanan</h3>
                <p className="text-[11px] text-zinc-500">Silakan masukkan data keaslian entitas pemohon informasi hutan.</p>
              </div>

              {/* Field Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-xs">
                  <label htmlFor="input-nama" className="font-semibold text-zinc-700">Nama Lengkap Pemohon *</label>
                  <input
                    id="input-nama"
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Budi Santoso, S.Hut."
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500 text-xs"
                  />
                </div>
                
                <div className="space-y-1.5 text-xs">
                  <label htmlFor="input-instansi" className="font-semibold text-zinc-700">Instansi / Organisasi / KTH *</label>
                  <input
                    id="input-instansi"
                    type="text"
                    required
                    value={instansi}
                    onChange={(e) => setInstansi(e.target.value)}
                    placeholder="Contoh: PT. Agro Lestari atau KTH Mekar Mandiri"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <label htmlFor="input-email" className="font-semibold text-zinc-700">Alamat Email Aktif *</label>
                  <input
                    id="input-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi@agrolestari.co.id"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <label htmlFor="input-phone" className="font-semibold text-zinc-700">No. Handphone / WhatsApp *</label>
                  <input
                    id="input-phone"
                    type="tel"
                    required
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5 text-xs">
                  <label htmlFor="input-surat" className="font-semibold text-zinc-700">Nomor Surat Permohonan Resmi *</label>
                  <input
                    id="input-surat"
                    type="text"
                    required
                    value={noSurat}
                    onChange={(e) => setNoSurat(e.target.value)}
                    placeholder="Contoh: 120/ALS-DIR/V/2026 atau 600/142/DPUTR/2026"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5 text-xs">
                  <label htmlFor="input-alamat" className="font-semibold text-zinc-700">Alamat Korespondensi / Kantor Lengkap *</label>
                  <textarea
                    id="input-alamat"
                    rows={2}
                    required
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Jl. Merdeka No. 10, Kel. Teluk Dalam, Kec. Samarinda Kota, Kota Samarinda"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-hidden focus:border-forest-600 focus:ring-1 focus:ring-forest-500"
                  />
                </div>
              </div>

              {/* Attachments Area */}
              <div className="space-y-4">
                <span className="font-bold text-xs text-zinc-800 tracking-wide block">
                  Unggah Berkas Pendukung Pelayanan (PDF & SHP)
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* File 1: Surat Permohonan PDF Dropzone */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-zinc-700 block">1. Surat Permohonan Resmi (.PDF)</span>
                    <div
                      onDragOver={handlePdfDragOver}
                      onDragLeave={handlePdfDragLeave}
                      onDrop={handlePdfDrop}
                      onClick={() => pdfInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] ${
                        pdfFile 
                          ? 'bg-emerald-50/40 border-emerald-500' 
                          : pdfDragging 
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300' 
                            : 'bg-zinc-50 border-zinc-300 hover:bg-zinc-100/50'
                      }`}
                    >
                      <input
                        type="file"
                        ref={pdfInputRef}
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setPdfFile(e.target.files[0]);
                          }
                        }}
                      />
                      {pdfFile ? (
                        <div className="space-y-1">
                          <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                          <p className="text-xs font-bold text-zinc-900 truncate max-w-[200px] mt-1.5">{pdfFile.name}</p>
                          <p className="text-[10px] text-zinc-500">{((pdfFile.size || 120000) / 1024 / 1024).toFixed(2)} MB</p>
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block">Terpilih</span>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <Upload className="w-8 h-8 text-zinc-400 mx-auto animate-bounce-slow" />
                          <p className="text-xs font-semibold text-zinc-800">Tarik berkas PDF atau klik di sini</p>
                          <p className="text-[10px] text-zinc-400">Batasan ukuran: 10MB (.pdf)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* File 2: SHP RAR/ZIP Dropzone */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-zinc-700 block">2. Berkas Peta Batas SHP (.RAR/.ZIP)</span>
                    <div
                      onDragOver={handleShpDragOver}
                      onDragLeave={handleShpDragLeave}
                      onDrop={handleShpDrop}
                      onClick={() => shpInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] ${
                        shpFile 
                          ? 'bg-emerald-50/40 border-emerald-500' 
                          : shpDragging 
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300' 
                            : 'bg-zinc-50 border-zinc-300 hover:bg-zinc-100/50'
                      }`}
                    >
                      <input
                        type="file"
                        ref={shpInputRef}
                        accept=".rar,.zip,.7z"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setShpFile(e.target.files[0]);
                          }
                        }}
                      />
                      {shpFile ? (
                        <div className="space-y-1">
                          <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                          <p className="text-xs font-bold text-zinc-900 truncate max-w-[200px] mt-1.5">{shpFile.name}</p>
                          <p className="text-[10px] text-zinc-500">{((shpFile.size || 310000) / 1024 / 1024).toFixed(2)} MB</p>
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block">Terpilih</span>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <Upload className="w-8 h-8 text-zinc-400 mx-auto animate-bounce-slow" />
                          <p className="text-xs font-semibold text-zinc-800">Tarik berkas RAR/ZIP atau klik di sini</p>
                          <p className="text-[10px] text-zinc-400">Format SHP kompresi (.zip, .rar)</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit panel */}
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4 mt-8">
                <div className="text-xs text-zinc-500 leading-snug">
                  Dengan menekan tombol kirim permohonan, data dan dokumen Anda akan tercatat dalam pelacak transparansi publik BPKH Wilayah X.
                </div>
                <button
                  type="submit"
                  className="bg-forest-700 hover:bg-forest-800 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:translate-y-[-1px] shrink-0 active:translate-y-0"
                >
                  <Send className="w-4 h-4" />
                  Kirim Permohonan
                </button>
              </div>

            </form>
          </div>
        )
      ) : (
        /* Tracking list of applications */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Tracker search and chooser */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs space-y-4">
              <span className="font-bold text-xs text-zinc-950 block">Pencarian & Lacak Surat</span>
              
              <div className="relative text-xs">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Ketik No. Registrasi..."
                  value={trackSearchQuery}
                  onChange={(e) => {
                    setTrackSearchQuery(e.target.value);
                    const matched = permohonanList.find(
                      p => p.id.toLowerCase().includes(e.target.value.toLowerCase()) ||
                           p.instansi.toLowerCase().includes(e.target.value.toLowerCase())
                    );
                    if (matched) setSelectedTrackId(matched.id);
                  }}
                  className="w-full pl-9 pr-3 py-2 border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <div className="border-t border-zinc-100 pt-3 space-y-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">Pilih Berkas Aktif (Testing):</span>
                <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1">
                  {permohonanList
                    .filter(p => p.id.toLowerCase().includes(trackSearchQuery.toLowerCase()) || p.instansi.toLowerCase().includes(trackSearchQuery.toLowerCase()))
                    .map(p => {
                      const isSelected = selectedTrackId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedTrackId(p.id);
                            setSurveyFinishedId(null);
                          }}
                          className={`w-full text-left p-3 rounded-lg border text-xs transition-all cursor-pointer block ${
                            isSelected 
                              ? 'bg-emerald-50/70 border-emerald-500 text-emerald-950 font-semibold ring-1 ring-emerald-400' 
                              : 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-55/60'
                          }`}
                        >
                          <div className="flex justify-between items-center text-[10px] mb-1">
                            <span className="font-mono tracking-wide font-semibold text-zinc-500">{p.id}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              p.status === 'SELESAI' ? 'bg-emerald-100 text-[#064E3B]' :
                              p.status === 'DIPROSES' ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-amber-100 text-amber-800'
                            }`}>{p.status}</span>
                          </div>
                          <p className="truncate font-bold text-zinc-950">{p.instansi}</p>
                          <p className="text-[10px] text-zinc-400 truncate mt-0.5">{p.keperluanLabel}</p>
                        </button>
                      );
                    })}
                  {permohonanList.length === 0 && (
                    <p className="text-[11px] text-zinc-400 text-center py-4">Belum ada permohonan terdaftar.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stepper tracking detailed panel */}
          <div className="lg:col-span-3 space-y-6">
            {selectedTrackItem ? (
              <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
                
                {/* Visual Header of tracked letter */}
                <div className="bg-gradient-to-r from-zinc-900 to-zinc-850 p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-mono text-emerald-400 font-semibold text-xs tracking-wider">{selectedTrackItem.id}</span>
                    <h4 className="text-base font-bold tracking-tight">{selectedTrackItem.keperluanLabel}</h4>
                    <p className="text-zinc-400 text-xs">{selectedTrackItem.instansi} • No Surat: {selectedTrackItem.noSurat}</p>
                  </div>
                  <div className="bg-zinc-800 px-4 py-2 rounded-lg border border-zinc-700 shrink-0 text-center text-xs">
                    <span className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase block mb-0.5">ESTIMASI KELUAR</span>
                    <p className="font-semibold text-white">
                      {new Date(selectedTrackItem.tglEstimasiSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-8">
                  {/* Stepper */}
                  <div className="relative">
                    {/* Progress Track Line */}
                    <div className="absolute left-[20px] md:left-auto md:top-[16px] md:bottom-auto md:h-1 md:w-[85%] bg-zinc-200 md:translate-x-[15%] h-full top-0 w-1" />
                    
                    {/* Active Progress colored highlight line link */}
                    <div className={`absolute left-[20px] md:left-auto md:top-[16px] md:bottom-auto md:h-1 bg-emerald-600 md:translate-x-[15%] h-1/2 top-0 w-1 transition-all duration-500 ${
                      selectedTrackItem.status === 'SELESAI' ? 'md:w-[75%] h-full' :
                      selectedTrackItem.status === 'DIPROSES' ? 'md:w-[37.5%] h-1/2' : 'md:w-[0%] h-[0%]'
                    }`} />

                    <div className="relative flex flex-col md:flex-row md:justify-between gap-6 md:gap-0">
                      
                      {/* Step 1: RECEIVED */}
                      <div className="flex md:flex-col items-start md:items-center gap-3.5 md:gap-2 text-left md:text-center md:w-1/3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold font-mono text-xs z-10 ${
                          selectedTrackItem.status === 'PENDING' || selectedTrackItem.status === 'DIPROSES' || selectedTrackItem.status === 'SELESAI'
                            ? 'bg-amber-500 text-white shadow-md ring-4 ring-amber-100'
                            : 'bg-zinc-200 text-zinc-500'
                        }`}>
                          1
                        </div>
                        <div>
                          <p className="font-bold text-xs text-zinc-950">Syarat Diterima</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">
                            {new Date(selectedTrackItem.tglPengajuan).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </p>
                        </div>
                      </div>

                      {/* Step 2: IN WORK */}
                      <div className="flex md:flex-col items-start md:items-center gap-3.5 md:gap-2 text-left md:text-center md:w-1/3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold font-mono text-xs z-10 transition-all ${
                          selectedTrackItem.status === 'DIPROSES' || selectedTrackItem.status === 'SELESAI'
                            ? 'bg-emerald-600 text-white shadow-md ring-4 ring-emerald-100'
                            : 'bg-zinc-200 text-zinc-450'
                        }`}>
                          2
                        </div>
                        <div>
                          <p className="font-bold text-xs text-zinc-950">Sedang Diproses SIG</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">
                            {selectedTrackItem.tglDiproses 
                              ? new Date(selectedTrackItem.tglDiproses).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                              : 'Estimasi Mandiri'}
                          </p>
                        </div>
                      </div>

                      {/* Step 3: DONE */}
                      <div className="flex md:flex-col items-start md:items-center gap-3.5 md:gap-2 text-left md:text-center md:w-1/3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold font-mono text-xs z-10 transition-all ${
                          selectedTrackItem.status === 'SELESAI'
                            ? 'bg-emerald-600 text-white shadow-md ring-4 ring-emerald-100'
                            : 'bg-zinc-200 text-zinc-450'
                        }`}>
                          3
                        </div>
                        <div>
                          <p className="font-bold text-xs text-zinc-950">Telaah Selesai</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">
                            {selectedTrackItem.tglSelesai 
                              ? new Date(selectedTrackItem.tglSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                              : 'Tunggu Validasi'}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Status description alert */}
                  <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2">
                    <span className="text-[10px] font-mono tracking-wider font-bold text-zinc-500 block uppercase">
                      CATATAN PETUGAS BPKH (REAL-TIME LOG):
                    </span>
                    <p className="text-xs text-zinc-700 leading-relaxed font-medium">
                      "{selectedTrackItem.statusCatatan}"
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      SLA Keperluan: <strong>{selectedTrackItem.slaEstimasiHari} Hari Kerja</strong> dikoordinasikan transparan.
                    </p>
                  </div>

                  {/* Applicant identity resume */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl border border-zinc-100">
                      <span className="font-bold text-zinc-900 border-b border-zinc-50 pb-1.5 block">Identitas Pemohon</span>
                      <div className="mt-2.5 space-y-1.5 text-zinc-650">
                        <p><strong>Nama:</strong> {selectedTrackItem.namaPemohon}</p>
                        <p><strong>Kontak HP:</strong> {selectedTrackItem.noHp}</p>
                        <p><strong>Korespondensi:</strong> {selectedTrackItem.email}</p>
                        <p><strong>Alamat:</strong> {selectedTrackItem.alamat}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-zinc-100">
                      <span className="font-bold text-zinc-900 border-b border-zinc-50 pb-1.5 block">File Dokumen yang Anda Dikirim</span>
                      <div className="mt-2.5 space-y-2 text-zinc-650">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-zinc-500" />
                          <span className="truncate max-w-[180px] font-medium text-zinc-800">{selectedTrackItem.suratPermohonanName}</span>
                          <span className="text-[10px] text-zinc-400">({selectedTrackItem.suratPermohonanSize})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Compass className="w-4 h-4 text-zinc-400" />
                          <span className="truncate max-w-[180px] font-medium text-zinc-800">{selectedTrackItem.shpFileName}</span>
                          <span className="text-[10px] text-zinc-400">({selectedTrackItem.shpFileSize})</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SURVEY COMPLETED GATE & FILE DOWNLOAD ZONE */}
                  {selectedTrackItem.status === 'SELESAI' && (
                    <div id="survey-and-download-area" className="border-t border-zinc-100 pt-6 animate-scale-up">
                      {selectedTrackItem.surveyFilled || surveyFinishedId === selectedTrackItem.id ? (
                        /* Survey already filled - downloads are ENABLED */
                        <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-4">
                          <div className="flex items-start gap-3">
                            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <h5 className="font-bold text-xs text-emerald-950 uppercase">Terima Kasih, Berkas Balasan Siap Diunduh!</h5>
                              <p className="text-[11px] text-emerald-700 mt-1 leading-normal">
                                Survei Kepuasan Elektronik Anda telah masuk ke Sistem Database BPKH Wilayah X. Tombol unduh sudah dibuka. Silakan unduh dokumen balasan surat dinas resmi (PDF) dan berkas deliniasi final (SHP).
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => handleDownloadFile(selectedTrackItem.suratBalasanName || 'Surat_Keputusan_Balasan_BPKH.pdf', 'Surat Balasan (PDF)')}
                              className="bg-white hover:bg-emerald-100/50 text-emerald-900 border border-emerald-200 py-3 px-4 rounded-xl flex items-center justify-between text-xs transition-colors cursor-pointer text-left"
                            >
                              <div className="space-y-0.5">
                                <span className="font-semibold block truncate max-w-[180px]">
                                  {selectedTrackItem.suratBalasanName || 'Surat_Balasan_BPKH.pdf'}
                                </span>
                                <span className="text-[10px] text-zinc-500 font-mono">Size: {selectedTrackItem.suratBalasanSize || '1.8 MB'}</span>
                              </div>
                              <Download className="w-4 h-4 text-emerald-600 ml-2" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadFile(selectedTrackItem.shpBalasanName || 'File_Delineasi_Kawasan_Hutan.zip', 'Peta Hasil Spasial (SHP)')}
                              className="bg-white hover:bg-emerald-100/50 text-emerald-900 border border-emerald-200 py-3 px-4 rounded-xl flex items-center justify-between text-xs transition-colors cursor-pointer text-left"
                            >
                              <div className="space-y-0.5">
                                <span className="font-semibold block truncate max-w-[180px]">
                                  {selectedTrackItem.shpBalasanName || 'Hasil_Overlay_Batas_Hutan.zip'}
                                </span>
                                <span className="text-[10px] text-zinc-500 font-mono">Size: {selectedTrackItem.shpBalasanSize || '4.2 MB'}</span>
                              </div>
                              <Download className="w-4 h-4 text-emerald-600 ml-2" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Survey form gate - download is BLOCKED */
                        <div className="p-5 bg-sky-50 rounded-2xl border border-sky-100 space-y-4">
                          <div className="flex items-start gap-3">
                            <Star className="w-5 h-5 text-sky-700 shrink-0 mt-0.5 animate-pulse" />
                            <div>
                              <h5 className="font-bold text-xs text-sky-950 uppercase">Survei Kepuasan Layanan (Indeks Kepuasan Masyarakat)</h5>
                              <p className="text-[11px] text-sky-800 mt-1 leading-relaxed">
                                Dokumen balasan/telaah Anda telah <strong>sepenuhnya siap!</strong> Sesuai peraturan transparansi pelayanan publik BPKH Wilayah X, <strong>kewajiban pemohon</strong> adalah mengisi penilaian singkat sebelum mendownload file hasil kerja.
                              </p>
                            </div>
                          </div>

                          <form onSubmit={submitSurvey} className="bg-white p-4 rounded-xl border border-sky-100 space-y-4">
                            <div className="space-y-1.5">
                              <span className="text-xs font-semibold text-zinc-800 block">1. Bagaimana Penilaian Anda Terhadap Kecepatan dan Kualitas Layanan Kami?</span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                  { score: 4, label: '😃 Sangat Puas', rating: 'Sangat Puas' },
                                  { score: 3, label: '😐 Puas', rating: 'Puas' },
                                  { score: 2, label: '😕 Cukup', rating: 'Cukup' },
                                  { score: 1, label: '😡 Kurang', rating: 'Kurang' }
                                ].map((item) => {
                                  const isActive = surveySkor === item.score;
                                  return (
                                    <button
                                      key={item.score}
                                      type="button"
                                      onClick={() => setSurveySkor(item.score)}
                                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                                        isActive 
                                          ? 'bg-sky-600 border-sky-600 text-white shadow-xs' 
                                          : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                                      }`}
                                    >
                                      {item.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-1.5 text-xs">
                              <label htmlFor="input-survey-comment" className="font-semibold text-zinc-800 block">2. Kritik, Saran, atau Komentar Anda:</label>
                              <textarea
                                id="input-survey-comment"
                                rows={2}
                                value={surveyKomentar}
                                onChange={(e) => setSurveyKomentar(e.target.value)}
                                placeholder="Tulis masukan tentang kesesuaian waktu pelayanan, keramahan petugas, serta kemudahan proses..."
                                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs focus:outline-hidden"
                              />
                            </div>

                            <div className="flex justify-end pt-1">
                              <button
                                type="submit"
                                className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                              >
                                <span>Kirim Survei & Buka Download</span>
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </form>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            ) : (
              <div className="bg-white border border-dashed border-zinc-300 rounded-xl p-12 text-center text-zinc-500 space-y-3">
                <Search className="w-10 h-10 text-zinc-300 mx-auto" />
                <p className="text-sm font-semibold text-zinc-800">Berkas Permohonan Tidak Terpilih</p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Silakan masukkan nomor resi pendaftaran Anda di bilah pencari sebelah kiri untuk melihat status pengerjaan atau mengisi survei IKM.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
