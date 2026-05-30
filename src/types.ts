/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StatusPermohonan = 'PENDING' | 'DIPROSES' | 'SELESAI';

export interface Permohonan {
  id: string; // Registration number, e.g., BPKH10-26-0001
  namaPemohon: string;
  instansi: string;
  email: string;
  noHp: string;
  alamat: string;
  keperluan: 'cek_status' | 'peta_kawasan' | 'analisis_fungsi' | 'perubahan_kawasan' | 'penutupan_lahan' | 'data_geospasial' | 'tora_pptpkh';
  keperluanLabel: string;
  noSurat: string;
  tglPengajuan: string; // ISO date
  slaEstimasiHari: number;
  tglEstimasiSelesai: string; // ISO date
  
  // Attachments from user
  suratPermohonanName: string;
  suratPermohonanSize: string;
  shpFileName: string;
  shpFileSize: string;
  
  // Admin responses
  status: StatusPermohonan;
  statusCatatan: string;
  tglDiproses?: string;
  tglSelesai?: string;
  
  // Response files uploaded by admin
  suratBalasanName?: string;
  suratBalasanSize?: string;
  shpBalasanName?: string;
  shpBalasanSize?: string;
  
  // Survey
  surveyFilled: boolean;
  surveySkor?: number; // 1 (Tidak Puas) to 4 (Sangat Puas)
  surveyKomentar?: string;
}

export interface KeperluanConfig {
  value: 'cek_status' | 'peta_kawasan' | 'analisis_fungsi' | 'perubahan_kawasan' | 'penutupan_lahan' | 'data_geospasial' | 'tora_pptpkh';
  label: string;
  deskripsi: string;
  slaDays: number;
}

export const KEPERLUAN_SERVICES: KeperluanConfig[] = [
  {
    value: 'cek_status',
    label: 'Cek Status Kawasan',
    deskripsi: 'Pemeriksaan status fungsi dan hukum kawasan hutan lindung, produksi, atau konservasi secara cepat.',
    slaDays: 3,
  },
  {
    value: 'peta_kawasan',
    label: 'Permohonan Peta Kawasan Hutan',
    deskripsi: 'Permohonan salinan hardcopy/softcopy Peta Penunjukan Kawasan Hutan Provinsi Papua terbaru.',
    slaDays: 5,
  },
  {
    value: 'analisis_fungsi',
    label: 'Analisis Status dan Fungsi Kawasan',
    deskripsi: 'Telaah mendalam tumpang susun fungsi kawasan hutan dengan rujukan tata ruang daerah terkini.',
    slaDays: 7,
  },
  {
    value: 'perubahan_kawasan',
    label: 'Permohonan Data Perubahan Kawasan',
    deskripsi: 'Informasi pelepasan kawasan hutan, tukar menukar kawasan hutan, atau pinjam pakai kawasan hutan.',
    slaDays: 10,
  },
  {
    value: 'penutupan_lahan',
    label: 'Permohonan Data Penutupan Lahan',
    deskripsi: 'Data statistik time-series rona dan tutupan lahan hutan (deforestasi/reforestasi) Wilayah Jayapura.',
    slaDays: 5,
  },
  {
    value: 'data_geospasial',
    label: 'Permohonan Data Geospasial',
    deskripsi: 'Penyediaan data spasial vektor/raster (Shp limit batas balai) untuk analisis tata ruang terintegrasi.',
    slaDays: 5,
  },
  {
    value: 'tora_pptpkh',
    label: 'Permohonan Data PPTPKH / TORA',
    deskripsi: 'Data inventarisasi penguasaan tanah dalam kawasan hutan untuk program Penyelesaian Penguasaan Tanah dalam Kawasan Hutan.',
    slaDays: 14,
  }
];

export interface BiayaEstimasiItem {
  komponen: string;
  jenis: string;
  biaya: string;
  penjelasan: string;
  kelebihan: string;
}

export const ESTIMASI_BIAYA_HOSTING: BiayaEstimasiItem[] = [
  {
    komponen: 'Frontend UI Hosting',
    jenis: 'GitHub Pages / Vercel / Netlify',
    biaya: 'Rp 0 (Selesai Selamanya)',
    penjelasan: 'Meng-host berkas static HTML/JS/CSS yang dihasilkan oleh kompilasi Vite.',
    kelebihan: 'SSL gratis, CDN global sangat cepat, uptime 99.9%, terintegrasi langsung dengan GitHub repository.',
  },
  {
    komponen: 'Penyimpanan Data (Database)',
    jenis: 'Firebase Firestore (Spark Plan)',
    biaya: 'Rp 0 (Memiliki Kuota Gratis Harian)',
    penjelasan: 'Menyimpan berkas teks permohonan, status pelacakan, dan data statistik kepuasan.',
    kelebihan: 'Kuotanya mencakup 50.000 baca & 20.000 tulis per hari. Sangat cukup untuk operasional BPKH.',
  },
  {
    komponen: 'Penyimpanan Berkas (Blob Storage)',
    jenis: 'Supabase Storage / Firebase Storage',
    biaya: 'Rp 0 (Free Tier up to 1GB - 5GB)',
    penjelasan: 'Penyimpanan untuk dokumen surat permohonan berupa PDF dan lampiran batas wilayah (peta RAR/ZIP).',
    kelebihan: 'Mendapat kapasitas gratis hingga 1 - 5 GB. Cukup untuk ratusan dokumen PDF dan file SHP kompresi.',
  },
  {
    komponen: 'Domain Kustom (Optional)',
    jenis: 'Nama Ekstensi .go.id / .id',
    biaya: 'Rp 0 s/d Rp 150.000 / tahun',
    penjelasan: 'Menggunakan domain resmi milik KLHK/Pemerintah, atau meminjam subdomain seperti sip.bpkh10.id.',
    kelebihan: 'Tingkat kepercayaan publik meningkat. Integrasi nama domain dengan instansi BPKH.',
  }
];

export interface AppNotification {
  id: string;
  sender: 'SYSTEM' | 'PEMOHON' | 'ADMIN';
  recipient: 'USER' | 'ADMIN' | 'ALL';
  message: string;
  timestamp: string;
  read: boolean;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'STATUS_CHANGE' | 'NEW_PERMOHONAN';
  permohonanId?: string;
}

