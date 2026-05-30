/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Server, Cloud, Database, Globe, Key, Shield, AlertTriangle, ExternalLink, ThumbsUp } from 'lucide-react';
import { ESTIMASI_BIAYA_HOSTING } from '../types';

interface CostEstimateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CostEstimateModal({ isOpen, onClose }: CostEstimateModalProps) {
  if (!isOpen) return null;

  return (
    <div id="cost-estimate-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-zinc-200 overflow-hidden my-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-forest-800 to-forest-600 px-6 py-5 text-white flex justify-between items-start">
          <div>
            <span className="bg-kayu-600 text-white font-mono text-xs uppercase px-2.5 py-1 rounded-full font-semibold tracking-wider">
              Solusi Rp 0,- (Zero Cost Serverless)
            </span>
            <h3 className="text-xl font-bold mt-2">Panduan Pendirian & Hosting Aplikasi</h3>
            <p className="text-emerald-100 text-xs mt-1">
              Bagaimana cara meng-hosting dan menjalankan sistem informasi ini secara gratis selamanya menggunakan Free-Tier awan.
            </p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-white hover:bg-white/15 p-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3.5">
            <ThumbsUp className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
            <div className="text-xs text-forest-900">
              <p className="font-semibold text-sm">Rekomendasi Utama Arsitektur</p>
              <p className="mt-1 leading-relaxed">
                Karena aplikasi ini berfokus pada pelayanan administrasi publik tingkat wilayah (BPKH Wilayah X), jumlah permohonan harian berkisar antara 5-50 berkas. Skala ini <strong>sangat cocok</strong> dipasangkan dengan skema <strong>Serverless Free Tier</strong>. Anda tidak perlu menyewa server VPS bulanan.
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-zinc-950 mb-3 flex items-center gap-2">
              <Database className="w-4 h-4 text-forest-700" />
              Tabel Rincian Infrastruktur Tanpa Biaya (Rp 0,-)
            </h4>
            <div className="overflow-x-auto border border-zinc-100 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-100 text-zinc-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">Komponen</th>
                    <th className="p-3.5">Teknologi Gratisan</th>
                    <th className="p-3.5">Biaya</th>
                    <th className="p-3.5">Kapasitas Maksimal Gratis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-zinc-700">
                  {ESTIMASI_BIAYA_HOSTING.map((item, index) => (
                    <tr key={index} className="hover:bg-zinc-50/50">
                      <td className="p-3.5 font-medium text-zinc-950 flex flex-col">
                        <span>{item.komponen}</span>
                        <span className="text-[10px] text-zinc-500 font-normal">{item.penjelasan}</span>
                      </td>
                      <td className="p-3.5">{item.jenis}</td>
                      <td className="p-3.5 font-mono text-forest-800 font-semibold">{item.biaya}</td>
                      <td className="p-3.5 text-zinc-600 leading-normal">{item.kelebihan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-zinc-100 bg-zinc-50 space-y-2">
              <h5 className="font-bold text-xs text-zinc-950 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                Langkah Deploy ke GitHub Pages
              </h5>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-600 leading-relaxed">
                <li>Buat repositori baru di akun GitHub Anda (misal: <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[11px]">sip-bpkh</code>).</li>
                <li>Build proyek ini dengan perintah <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[11px]">npm run build</code> untuk menghasilkan folder <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[11px]">dist</code>.</li>
                <li>Gunakan GitHub Action atau push folder <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[11px]">dist</code> ke branch <code className="bg-zinc-200 px-1 py-0.5 rounded font-mono text-[11px]">gh-pages</code>.</li>
                <li>Aktifkan Pages di menu <code className="font-semibold text-zinc-800">Settings &gt; Pages</code> di GitHub.</li>
                <li>Situs siap diakses publik di <code className="text-emerald-700 underline font-mono text-[11px]">https://[user-github].github.io/sip-bpkh</code>.</li>
              </ol>
            </div>

            <div className="p-4 rounded-xl border border-zinc-100 bg-zinc-50 space-y-2">
              <h5 className="font-bold text-xs text-zinc-950 flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-600" />
                Langkah Integrasi Firestore (Database)
              </h5>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-600 leading-relaxed">
                <li>Masuk ke <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-emerald-600 font-semibold hover:underline flex inline-flex items-center gap-0.5">Firebase Console <ExternalLink className="w-3 h-3" /></a> menggunakan akun Google.</li>
                <li>Buat Proyek Baru dan aktifkan modul <code className="font-semibold text-zinc-800">Firestore Database</code>.</li>
                <li>Atur wilayah database terdekat di <code className="font-mono text-[11px]">asia-southeast2</code> (Jakarta) untuk akses kilat.</li>
                <li>Salin konfigurasi Firebase SDK (API Key, Domain, dll) ke dalam aplikasi.</li>
                <li>Pasang aturan keamanan (Security Rules) agar publik hanya bisa membaca progres permohonan miliknya sendiri berdasarkan ID.</li>
              </ol>
            </div>
          </div>

          {/* REAL-TIME CHANNELS CORNER */}
          <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-3">
            <h5 className="font-bold text-xs text-emerald-950 flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-600" />
              Integrasi Saluran Notifikasi Real-Time &amp; Email Rp 0 (Kompatibel GitHub Pages)
            </h5>
            <p className="text-xs text-[#064E3B] leading-relaxed">
              Karena GitHub Pages hanya mendukung konten statis (tanpa server backend NodeJS), Anda dapat mengintegrasikan layanan pihak ketiga gratis yang menyediakan pustaka Client murni untuk mengirimkan notifikasi:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1.5">
              <div className="bg-white p-3 rounded-lg border border-emerald-100/50 text-left">
                <p className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  1. Pusher Channels
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 leading-normal">
                  Sistem WebSocket real-time. Kuota gratis memberi <strong>200.000 pesan/hari</strong>. Sangat cocok jika Admin ingin status sirkulasi langsung muncul di layar pemohon tanpa me-refresh halaman.
                </p>
                <pre className="bg-zinc-50 text-[9px] p-2 rounded mt-2 font-mono overflow-x-auto text-zinc-600">
{`// Hubungkan pemohon secara real-time
import Pusher from 'pusher-js';
const pusher = new Pusher('YOUR_APP_KEY', {
  cluster: 'ap1'
});
const channel = pusher.subscribe('status-channel');
channel.bind('status-updated', (data) => {
  triggerNotification('ADMIN', 'USER', data.message, 'STATUS_CHANGE');
});`}
                </pre>
              </div>

              <div className="bg-white p-3 rounded-lg border border-emerald-100/50 text-left">
                <p className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                  2. EmailJS API
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 leading-normal">
                  Mengirim email otomatis langsung dari script frontend HTML. Kuota gratis memberi <strong>200 email/bulan</strong>. Berguna untuk notifikasi resmi ke email instansi pemohon saat berkas selesai.
                </p>
                <pre className="bg-zinc-50 text-[9px] p-2 rounded mt-2 font-mono overflow-x-auto text-zinc-600">
{`// Kirim email lewat browser pemohon
import emailjs from '@emailjs/browser';
emailjs.send("SERVICE_ID","TEMPLATE_ID",{
  to_name: applicantName,
  to_email: applicantEmail,
  message: "Berkas Anda BPKH10-26-02 telah SELESAI!",
}, "PUBLIC_KEY");`}
                </pre>
              </div>

              <div className="bg-white p-3 rounded-lg border border-emerald-100/50 text-left">
                <p className="font-bold text-xs text-emerald-950 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  3. Telegram Bot
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 leading-normal">
                  Notifikasi instan untuk Admin/Operator BPKH. <strong>Sepenuhnya Gratis Tanpa Batas</strong>. Bot Telegram dapat dipicu lewat query fetch sederhana langsung saat pemohon melakukan klik submit kirim berkas baru.
                </p>
                <pre className="bg-zinc-50 text-[9px] p-2 rounded mt-2 font-mono overflow-x-auto text-zinc-600">
{`// Kirim telegram alert ke HP Admin
fetch(\`https://api.telegram.org/bot\${TOKEN}/sendMessage\`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: "CH_ID_ADMIN",
    text: "⚠️ Ada permohonan baru masuk!"
  })
});`}
                </pre>
              </div>
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <p className="font-bold">Catatan Keamanan Berkas Unggahan (RAR/PDF):</p>
              <p className="mt-1">
                Sesuai operasional BPKH, surat pemohonan (PDF) dan berkas spasial batas kawasan hutan (SHP dlm RAR) bisa mencapai ukuran besar. Jangan menyimpan berkas mentah biner di dalam database Firestore. Gunakanlah <strong>Supabase Storage</strong> atau <strong>Firebase Cloud Storage</strong> (Keduanya menyajikan Free-Tier gratis hingga berkas terkompresi habis). Di aplikasi demo ini, kami menyimulasikan penyimpanan metadata berkas secara akurat tanpa membebankan server.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-zinc-50 px-6 py-4 flex justify-between items-center border-t border-zinc-200">
          <p className="text-[11px] text-zinc-500">
            Disediakan oleh Agen AI Studio secara gratis untuk kemajuan BPKH Wilayah X.
          </p>
          <button 
            type="button" 
            onClick={onClose}
            className="bg-forest-700 hover:bg-forest-800 text-white font-medium text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            Tutup & Mulai Aplikasi
          </button>
        </div>
      </div>
    </div>
  );
}
