/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import UserPortal from './components/UserPortal';
import AdminPortal from './components/AdminPortal';
import CostEstimateModal from './components/CostEstimateModal';
import { Permohonan, KEPERLUAN_SERVICES, AppNotification } from './types';
import { INITIAL_PERMOHONAN, INITIAL_NOTIFIKASI } from './data/mockData';
import { Compass, Shield, BookOpen, Layers, Menu, X as CloseIcon, Database, Check, Sparkles, HelpCircle, Bell, Volume2, VolumeX, Trash2, Clock, CheckSquare, Sparkles as SparkleIcon, Monitor } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'bpkh_wilayah_x_permohonan_data';

export default function App() {
  // Role toggler state: 'user' or 'admin'
  const [currentRole, setCurrentRole] = useState<'user' | 'admin'>('user');
  
  // Cost Guide details open state
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);

  // Mobile sidebar menu drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Applications list database state
  const [permohonanList, setPermohonanList] = useState<Permohonan[]>([]);

  // Notifications states
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeToasts, setActiveToasts] = useState<AppNotification[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Admin Passcode states (Option A - Sandbox Gating)
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const handleSwitchToAdmin = () => {
    const isUnlocked = sessionStorage.getItem('bpkh_admin_unlocked') === 'true';
    if (isUnlocked) {
      setCurrentRole('admin');
    } else {
      setIsPasscodeModalOpen(true);
      setPasscodeInput('');
      setPasscodeError('');
    }
  };

  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    // Gated with a simple default PIN or name: "1026" or "jayapura"
    if (passcodeInput === '1026' || passcodeInput.toLowerCase() === 'jayapura' || passcodeInput === 'admin123') {
      sessionStorage.setItem('bpkh_admin_unlocked', 'true');
      setCurrentRole('admin');
      setIsPasscodeModalOpen(false);
      setPasscodeError('');
      playChimeSound('success');
    } else {
      setPasscodeError('PIN atau Kata Sandi salah! Silakan coba lagi.');
      playChimeSound('info');
    }
  };

  // On mount: fetch existing localStorage or populate with high quality starting data
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        setPermohonanList(JSON.parse(saved));
      } else {
        setPermohonanList(INITIAL_PERMOHONAN);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_PERMOHONAN));
      }
    } catch (e) {
      console.error("Gagal mendecode localStorage, mengisi mock default:", e);
      setPermohonanList(INITIAL_PERMOHONAN);
    }

    try {
      const savedNotifs = localStorage.getItem('bpkh_wilayah_x_notifikasi_data');
      if (savedNotifs) {
        setNotifications(JSON.parse(savedNotifs));
      } else {
        setNotifications(INITIAL_NOTIFIKASI);
        localStorage.setItem('bpkh_wilayah_x_notifikasi_data', JSON.stringify(INITIAL_NOTIFIKASI));
      }
    } catch (e) {
      console.error("Gagal mendecode localStorage notifikasi:", e);
      setNotifications(INITIAL_NOTIFIKASI);
    }
  }, []);

  // Web Audio chime generator (Rp 0 - native synthesis)
  const playChimeSound = (type: 'info' | 'success' | 'new') => {
    if (!audioEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      if (type === 'new') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880.00, now + 0.1); // A5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now); // E5
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch (err) {
      console.warn('AudioContext failed to trigger (needs user interaction first):', err);
    }
  };

  // Browser desktop native notifications requester
  const requestDesktopNotification = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('Notifikasi SIP BPKH X Aktif', {
            body: 'Anda akan menerima pemberitahuan real-time mengenai status permohonan Anda langsung di desktop.',
          });
          playChimeSound('success');
        }
      });
    } else {
      alert('Browser Anda tidak mendukung Web Desktop Notification.');
    }
  };

  // Trigger both live state notifications and toast elements
  const triggerNotification = (
    sender: 'SYSTEM' | 'PEMOHON' | 'ADMIN',
    recipient: 'USER' | 'ADMIN' | 'ALL',
    message: string,
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'STATUS_CHANGE' | 'NEW_PERMOHONAN',
    permohonanId?: string
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      sender,
      recipient,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      type,
      permohonanId
    };

    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      localStorage.setItem('bpkh_wilayah_x_notifikasi_data', JSON.stringify(updated));
      return updated;
    });

    setActiveToasts(prev => [...prev, newNotif]);
    // Dismiss toast after 5 seconds automatically
    setTimeout(() => {
      setActiveToasts(prev => prev.filter(t => t.id !== newNotif.id));
    }, 5000);

    // Play synthesized Sound Effect
    if (type === 'NEW_PERMOHONAN') {
      playChimeSound('new');
    } else if (type === 'STATUS_CHANGE') {
      playChimeSound('success');
    } else {
      playChimeSound('info');
    }

    // Native browser push notification
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(type === 'NEW_PERMOHONAN' ? 'Surat Masuk Baru BPKH X' : 'Pembaruan Berkas BPKH X', {
          body: message,
          tag: permohonanId
        });
      } catch (e) {
        console.warn('Gagal memicu desktop notification:', e);
      }
    }
  };

  // Sync state changes to local storage helper
  const syncToLocalStorage = (newList: Permohonan[]) => {
    setPermohonanList(newList);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newList));
  };

  // Create/append new application from User Portal
  const handleAddPermohonan = (
    data: Omit<Permohonan, 'id' | 'tglPengajuan' | 'status' | 'statusCatatan' | 'surveyFilled' | 'tglEstimasiSelesai'>
  ): string => {
    // Generate next serial code
    const count = permohonanList.length;
    const nextNum = String(count + 1).padStart(4, '0');
    const generatedId = `BPKH10-26-${nextNum}`;

    const tglNow = new Date().toISOString();
    // Calculate targeted completion datetime (SLA days calendar delta)
    const SLA_MS = data.slaEstimasiHari * 24 * 60 * 60 * 1000;
    const tglEstimasi = new Date(Date.now() + SLA_MS).toISOString();

    const newRecord: Permohonan = {
      ...data,
      id: generatedId,
      tglPengajuan: tglNow,
      tglEstimasiSelesai: tglEstimasi,
      status: 'PENDING',
      statusCatatan: 'Berkas permohonan Anda telah tercatat secara sistematis di BPKH Wilayah X. Operator kami akan memeriksa kelayakan batas koordinat peta SHP dan lampiran surat pernyataan resmi.',
      surveyFilled: false,
    };

    const updated = [...permohonanList, newRecord];
    syncToLocalStorage(updated);

    // Trigger notification to Admin
    triggerNotification(
      'PEMOHON',
      'ADMIN',
      `Permohonan Masuk Baru: ${generatedId} (${data.instansi}) - Keperluan: ${data.keperluanLabel}`,
      'NEW_PERMOHONAN',
      generatedId
    );

    return generatedId;
  };

  // Update application status (Admin functions)
  const handleUpdatePermohonanStatus = (id: string, updateData: Partial<Permohonan>) => {
    let oldStatus = '';
    let newStatus = updateData.status || '';
    let statusNotes = updateData.statusCatatan || '';
    let instansi = '';

    const updated = permohonanList.map(item => {
      if (item.id === id) {
        oldStatus = item.status;
        instansi = item.instansi;
        return {
          ...item,
          ...updateData
        };
      }
      return item;
    });

    syncToLocalStorage(updated);

    // Trigger notification if status actually changed
    if (newStatus && newStatus !== oldStatus) {
      triggerNotification(
        'ADMIN',
        'USER',
        `Status permohonan ${id} (${instansi}) telah diperbarui menjadi [${newStatus}]. Catatan: "${statusNotes}"`,
        'STATUS_CHANGE',
        id
      );
    }
  };

  // Delete specific application (Admin functions)
  const handleDeletePermohonan = (id: string) => {
    const updated = permohonanList.filter(item => item.id !== id);
    syncToLocalStorage(updated);
  };

  // Fill in applicant satisfaction surveys and auto-save
  const handleFillSurvey = (id: string, skor: number, komentar: string) => {
    const updated = permohonanList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          surveyFilled: true,
          surveySkor: skor,
          surveyKomentar: komentar
        };
      }
      return item;
    });
    syncToLocalStorage(updated);
  };

  // Import uploaded backup databases completely from Admin consoles
  const handleImportDatabase = (importedData: Permohonan[]) => {
    syncToLocalStorage(importedData);
  };

  // Dynamic filtered list of notifications for the active view role
  const currentNotifs = notifications.filter(n => {
    if (currentRole === 'admin') {
      return n.recipient === 'ADMIN' || n.recipient === 'ALL';
    } else {
      return n.recipient === 'USER' || n.recipient === 'ALL';
    }
  });

  const unreadCount = currentNotifs.filter(n => !n.read).length;

  const handleMarkAllAsRead = () => {
    const updated = notifications.map(n => {
      const belongs = currentRole === 'admin' 
        ? (n.recipient === 'ADMIN' || n.recipient === 'ALL')
        : (n.recipient === 'USER' || n.recipient === 'ALL');
      if (belongs) {
        return { ...n, read: true };
      }
      return n;
    });
    setNotifications(updated);
    localStorage.setItem('bpkh_wilayah_x_notifikasi_data', JSON.stringify(updated));
    playChimeSound('info');
  };

  const handleClearHistory = () => {
    const updated = notifications.filter(n => {
      const belongs = currentRole === 'admin' 
        ? (n.recipient === 'ADMIN' || n.recipient === 'ALL')
        : (n.recipient === 'USER' || n.recipient === 'ALL');
      return !belongs;
    });
    setNotifications(updated);
    localStorage.setItem('bpkh_wilayah_x_notifikasi_data', JSON.stringify(updated));
    playChimeSound('info');
  };

  // Get dynamic breadcrumb path info
  const getBreadcrumbTitle = () => {
    if (currentRole === 'user') {
      return 'Monitoring Permohonan';
    }
    return 'Kelola Surat Masuk & Analisis';
  };

  const getSLAUnprocessedCount = () => {
    return permohonanList.filter(p => p.status === 'PENDING').length;
  };

  // Shared Sidebar Content Render
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#064E3B] text-white">
      {/* Institution Logo Branding */}
      <div className="p-6 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-400 rounded-lg flex items-center justify-center font-bold text-emerald-950 shadow-xs shrink-0 select-none">
            SP
          </div>
          <div>
            <h1 className="text-white font-extrabold leading-tight text-sm tracking-wide">
              SIPANDU
            </h1>
            <p className="text-[10px] text-emerald-250 uppercase font-medium leading-none mt-1">
              BPKH X JAYAPURA
            </p>
          </div>
        </div>
        <div className="mt-3 text-[10px] text-emerald-200/90 leading-tight font-normal bg-emerald-900/40 p-2.5 rounded border border-emerald-800/20">
          Sistem Informasi Pelayanan Terpadu
        </div>
      </div>

      {/* Navigation Menus with Roles */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {/* User Role Options */}
        <div>
          <div className="text-[10px] font-bold text-emerald-300/60 uppercase tracking-widest px-2.5 mb-2">
            Menu Pemohon
          </div>
          <button
            type="button"
            onClick={() => {
              setCurrentRole('user');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              currentRole === 'user'
                ? 'bg-emerald-800/60 text-white border-l-4 border-emerald-400 font-bold shadow-xs'
                : 'text-emerald-100 hover:bg-emerald-800/30'
            }`}
          >
            <Compass className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Portal Pemohon</span>
          </button>
        </div>

        {/* Administrator Role Options */}
        <div>
          <div className="text-[10px] font-bold text-emerald-300/60 uppercase tracking-widest px-2.5 mb-2">
            Admin BPKH
          </div>
          <button
            type="button"
            onClick={() => {
              if (currentRole === 'admin') {
                setIsMobileMenuOpen(false);
              } else {
                handleSwitchToAdmin();
                setIsMobileMenuOpen(false);
              }
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              currentRole === 'admin'
                ? 'bg-emerald-800/60 text-white border-l-4 border-emerald-400 font-bold shadow-xs'
                : 'text-emerald-100 hover:bg-emerald-800/30'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="flex-1 text-left">Internal Admin BPKH</span>
            {getSLAUnprocessedCount() > 0 && (
              <span className="bg-amber-500 text-emerald-950 font-bold text-[10px] w-5 h-5 flex items-center justify-center rounded-full shrink-0">
                {getSLAUnprocessedCount()}
              </span>
            )}
          </button>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans flex flex-col md:flex-row selection:bg-emerald-600 selection:text-white antialiased overflow-x-hidden">
      
      {/* DESKTOP SIDEBAR PANEL */}
      <aside className="hidden md:flex md:w-64 shrink-0 border-r border-[#E2E8F0] z-20 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* MOBILE HEADER RESPONSIVE TOGGLE */}
      <header className="md:hidden bg-[#064E3B] text-white py-3.5 px-4 border-b border-emerald-800 flex items-center justify-between sticky top-0 z-30 shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-emerald-400 rounded-lg flex items-center justify-center font-black text-emerald-950 text-[10px]">
            SP
          </div>
          <div>
            <span className="font-bold text-xs tracking-wider block">SIPANDU</span>
            <span className="text-[9px] block opacity-75 leading-none">BPKH X Jayapura</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1 hover:bg-emerald-800 rounded transition-colors text-white cursor-pointer"
            aria-label="Toggle Navigation Drawer"
          >
            {isMobileMenuOpen ? <CloseIcon className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER OVERLAY MENU */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-zinc-950/60 backdrop-blur-xs flex">
          <div className="w-72 bg-[#064E3B] h-full shadow-2xl relative flex flex-col animate-slide-in">
            <div className="absolute top-3 right-3">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1 hover:bg-emerald-800 rounded text-emerald-100"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 h-full">
              {renderSidebarContent()}
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* PRIMARY CENTRAL STAGE & WORKSPACE */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* UPPER BREADCRUMB BAR (Clean Minimalism Style) */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between shrink-0 relative z-30">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium">
            <span className="text-slate-400">Dashboard</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500 font-normal">
              {currentRole === 'user' ? 'Portal Pelayanan' : 'Sistem Administrasi'}
            </span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-800">{getBreadcrumbTitle()}</span>
          </div>

          <div className="flex items-center gap-4">
            
            {/* REAL-TIME AUDIO SYNTHESIS TOGGLER */}
            <button
              type="button"
              onClick={() => {
                setAudioEnabled(!audioEnabled);
                playChimeSound('info');
              }}
              title={audioEnabled ? "Matikan Suara Chime" : "Aktifkan Suara Chime"}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                audioEnabled 
                  ? 'bg-emerald-50 border-emerald-200 text-[#059669]' 
                  : 'bg-zinc-50 border-zinc-200 text-zinc-400'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* REAL-TIME BELL NOTIFICATION CENTER CONTROL */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className={`p-2 rounded-lg border transition-all relative cursor-pointer ${
                  isNotifOpen || unreadCount > 0
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-slate-600 hover:bg-slate-50'
                }`}
                aria-label="Notifikasi Real-time"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* FLOATING NOTIFICATION CENTER DROPDOWN */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-50 overflow-hidden animate-slide-in">
                  <div className="p-4 bg-[#064E3B] text-white flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        Sinyal Real-Time Active
                      </h3>
                      <p className="text-[10px] text-emerald-200 mt-0.5">
                        Perubahan status &amp; berkas dipantau instan
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsNotifOpen(false)}
                      className="p-1 hover:bg-white/10 rounded transition-colors text-emerald-100"
                    >
                      <CloseIcon className="w-4 h-4" />
                    </button>
                  </div>

                  {/* QUICK SETTING PANELS */}
                  <div className="bg-slate-50 border-b border-slate-100 px-4 py-2 text-slate-600 flex flex-wrap gap-2 items-center justify-between text-[10px] font-semibold uppercase">
                    <button
                      type="button"
                      onClick={requestDesktopNotification}
                      className="text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      Aktifkan Desktop Notif
                    </button>
                    
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        className="text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                      >
                        Baca Semua
                      </button>
                      <button
                        type="button"
                        onClick={handleClearHistory}
                        className="text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                      >
                        Hapus Semua
                      </button>
                    </div>
                  </div>

                  {/* REAL-TIME SIMULATION CONTROLS FOR TESTING */}
                  <div className="p-3 bg-amber-50/50 border-b border-amber-100/60 text-slate-700">
                    <p className="text-[9px] font-bold text-amber-800 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Simulasi Kejadian Real-Time (Uji Coba Hubungan)
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const testId = `BPKH10-26-${String(Math.floor(Math.random() * 900) + 100).padStart(4, '0')}`;
                          triggerNotification(
                            'PEMOHON',
                            'ADMIN',
                            `SIMULASI REAL-TIME: Ada surat masuk baru dari Pemohon (ID: ${testId}) - Keperluan: Telaah Rencana Kegiatan`,
                            'NEW_PERMOHONAN',
                            testId
                          );
                        }}
                        className="flex-1 bg-white hover:bg-emerald-50 border border-[#E2E8F0] hover:border-emerald-200 text-[10px] py-1 px-1.5 rounded text-center transition-colors font-semibold text-slate-700 hover:text-[#064E3B] cursor-pointer"
                      >
                        Pemicu Surat Baru (Admin)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const ids = permohonanList.map(p => p.id);
                          const randomId = ids[Math.floor(Math.random() * ids.length)] || 'BPKH10-26-0002';
                          const statusList: ('DIPROSES' | 'SELESAI')[] = ['DIPROSES', 'SELESAI'];
                          const randomStatus = statusList[Math.floor(Math.random() * statusList.length)];
                          
                          triggerNotification(
                            'ADMIN',
                            'USER',
                            `SIMULASI REAL-TIME: Berkas permohonan Anda ${randomId} telah dialihkan statusnya ke [${randomStatus}]. Operator teknis menuangkan peta dasar penunjukan.`,
                            'STATUS_CHANGE',
                            randomId
                          );
                        }}
                        className="flex-1 bg-white hover:bg-amber-55 border border-[#E2E8F0] hover:border-amber-200 text-[10px] py-1 px-1.5 rounded text-center transition-colors font-semibold text-slate-700 hover:text-amber-800 cursor-pointer"
                      >
                        Pemicu Ubah Status (User)
                      </button>
                    </div>
                  </div>

                  {/* NOTIFICATION FEED LIST */}
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {currentNotifs.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs">
                        <Clock className="w-6 h-6 mx-auto mb-2 opacity-40 text-slate-400" />
                        <p>Tidak ada log notifikasi aktif untuk peran ini.</p>
                      </div>
                    ) : (
                      currentNotifs.map(notif => (
                        <div
                          key={notif.id}
                          className={`p-3.5 text-xs transition-colors hover:bg-slate-50 flex gap-3 ${
                            notif.read ? 'bg-white opacity-70' : 'bg-emerald-50/20 font-medium'
                          }`}
                        >
                          {/* Alert colored boundary */}
                          <div className={`w-1.5 rounded-full shrink-0 ${
                            notif.type === 'NEW_PERMOHONAN' ? 'bg-emerald-500' :
                            notif.type === 'STATUS_CHANGE' ? 'bg-amber-500' : 'bg-slate-300'
                          }`} />

                          <div className="flex-1 min-w-0">
                            <p className="text-slate-800 leading-relaxed text-left break-words">
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-400">
                              <span className="font-semibold text-slate-500">
                                {notif.type === 'NEW_PERMOHONAN' ? 'SURAT BARU' :
                                 notif.type === 'STATUS_CHANGE' ? 'STATUS UPDATE' : 'INFORMASI'}
                              </span>
                              <span>•</span>
                              <span>{new Date(notif.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                          
                          {/* Circle read indicator status */}
                          {!notif.read && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = notifications.map(n => n.id === notif.id ? { ...n, read: true } : n);
                                setNotifications(updated);
                                localStorage.setItem('bpkh_wilayah_x_notifikasi_data', JSON.stringify(updated));
                                playChimeSound('info');
                              }}
                              title="Tandai sebagai dibaca"
                              className="w-2.5 h-2.5 bg-emerald-600 rounded-full shrink-0 self-center hover:bg-slate-400 transition-all cursor-pointer"
                            />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="bg-slate-50 p-2.5 text-center border-t border-slate-100 text-[9px] text-slate-400 tracking-wider font-semibold">
                    ROLE PORTAL: {currentRole === 'user' ? 'PEMOHON DATA' : 'ADMINISTRATOR BPKH'}
                  </div>
                </div>
              )}
            </div>

            {/* IDENTITY METADATA PORTAL */}
            <div className="text-right hidden sm:block">
              {currentRole === 'user' ? (
                <>
                  <p className="text-xs font-bold text-slate-800">Pemohon Informasi</p>
                  <p className="text-[9px] text-[#059669] font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-tighter mt-0.5">
                    Modul Mandiri
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold text-slate-800">Admin BPKH X</p>
                  <p className="text-[9px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase tracking-tighter mt-0.5">
                    Mode Verifikator
                  </p>
                </>
              )}
            </div>
            
            {/* Visual avatar badge */}
            <button
              type="button"
              onClick={() => {
                if (currentRole === 'user') {
                  handleSwitchToAdmin();
                } else {
                  setCurrentRole('user');
                  playChimeSound('success');
                }
              }}
              title="Ganti Peran Portal"
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs select-none cursor-pointer border hover:scale-105 transition-transform ${
                currentRole === 'admin' 
                  ? 'bg-slate-800 text-white border-slate-700' 
                  : 'bg-emerald-100 text-[#064E3B] border border-emerald-200'
              }`}
            >
              {currentRole === 'admin' ? 'AD' : 'PM'}
            </button>
          </div>
        </header>

        {/* WORKSPACE GRAPHIC CONTAINERS */}
        <main className="flex-1 p-4 sm:p-6 bg-[#F8FAFC]">
          {currentRole === 'user' ? (
            <UserPortal 
              onAddPermohonan={handleAddPermohonan} 
              permohonanList={permohonanList}
              onFillSurvey={handleFillSurvey}
            />
          ) : (
            <AdminPortal 
              permohonanList={permohonanList}
              onUpdatePermohonanStatus={handleUpdatePermohonanStatus}
              onDeletePermohonan={handleDeletePermohonan}
              onImportDatabase={handleImportDatabase}
            />
          )}
        </main>

        {/* COMPLIANT MINIMALIST PUBLIC SERVICE FOOTER */}
        <footer className="mt-auto border-t border-[#E2E8F0] bg-white px-4 sm:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
          <p className="text-center sm:text-left">
            © 2026 BPKH WILAYAH X JAYAPURA • SIPANDU
          </p>
          <div className="flex gap-4 items-center">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-ping" />
              SLA ONLINE SECARA INTEGRAL
            </span>
            <span className="hidden md:inline">Server: serverless_rp_0</span>
          </div>
        </footer>
      </div>

      {/* Interactive budget consulting modal (Zero Rupiah plan) */}
      <CostEstimateModal 
        isOpen={isCostModalOpen} 
        onClose={() => setIsCostModalOpen(false)} 
      />

      {/* ADMIN PASSCODE GATEWAY DIALOG (Opsi A) */}
      {isPasscodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-emerald-100 max-w-sm w-full overflow-hidden animate-slide-in">
            <div className="bg-[#064E3B] p-5 text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-inner shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-sm tracking-wide">Gerbang Klasifikasi Administrator</h4>
                <p className="text-[10px] text-emerald-250 leading-none mt-1">SIPANDU BPKH X JAYAPURA</p>
              </div>
            </div>

            <form onSubmit={handleVerifyPasscode} className="p-6 space-y-4">
              <div className="text-center space-y-1">
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Halaman ini dibatasi hanya untuk staff, operator, dan pimpinan Balai Pemantapan Kawasan Hutan Wilayah X Jayapura.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-left">
                  Sandi / Kode PIN Akses
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan PIN / Sandi"
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (passcodeError) setPasscodeError('');
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#059669] focus:bg-white text-sm px-3 py-2.5 rounded-lg focus:outline-hidden text-center tracking-widest font-mono"
                  autoFocus
                />
              </div>

              {passcodeError && (
                <div className="bg-red-50 text-red-700 text-[11px] p-2.5 rounded-lg border border-red-150 flex gap-2 items-start text-left">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1.5" />
                  <p className="font-medium leading-tight">{passcodeError}</p>
                </div>
              )}

              {/* Sandbox info indicator that reveals current credentials for immediate deployment & testing */}
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-left">
                <p className="text-[10px] font-semibold text-emerald-950 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  Kredensial Akses Uji Coba:
                </p>
                <p className="text-[10px] text-[#064E3B] mt-1 leading-relaxed">
                  Gunakan PIN <strong className="font-mono bg-emerald-100 px-1 rounded text-emerald-950">1026</strong> atau sandi <strong className="font-mono bg-emerald-100 px-1 rounded text-emerald-950">jayapura</strong> untuk mengakses panel simulator kendali berkas surat masuk.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasscodeModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2.5 rounded-lg transition-colors cursor-pointer text-center"
                >
                  Batal / Kembali
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-lg transition-all shadow-md shadow-emerald-600/10 hover:shadow-emerald-700/20 active:scale-[0.98] cursor-pointer text-center"
                >
                  Verifikasi Akses
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FLOATING ACTION TOAST POPUP NOTIFICATION FEED */}
      <div className="fixed bottom-6 right-6 z-50 space-y-3 w-80 sm:w-96 pointer-events-none max-w-full">
        {activeToasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-xl border flex gap-3 text-xs animate-slide-in transition-all ${
              toast.type === 'NEW_PERMOHONAN'
                ? 'bg-[#064E3B] text-white border-emerald-800'
                : toast.type === 'STATUS_CHANGE'
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-white text-slate-800 border-[#E2E8F0]'
            }`}
          >
            {/* Soft ping circle */}
            <span className="relative flex h-20 w-2 mt-1.5 shrink-0 h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-amber-400"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>

            <div className="flex-1 min-w-0">
              <p className="font-bold flex items-center gap-1 uppercase tracking-wider text-[10px]">
                {toast.type === 'NEW_PERMOHONAN' ? 'Surat Masuk Baru BPKH' :
                 toast.type === 'STATUS_CHANGE' ? 'Status Berkas Diperbarui' : 'Notifikasi Baru'}
              </p>
              <p className="mt-1 leading-relaxed opacity-90 text-left break-words">{toast.message}</p>
            </div>
            
            <button
              type="button"
              onClick={() => setActiveToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="text-white/60 hover:text-white transition-colors self-start shrink-0 font-bold p-1 hover:bg-black/10 rounded cursor-pointer"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}

