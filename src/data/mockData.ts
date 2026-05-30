/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Permohonan, AppNotification } from '../types';

export const INITIAL_NOTIFIKASI: AppNotification[] = [
  {
    id: 'notif-1',
    sender: 'SYSTEM',
    recipient: 'ALL',
    message: 'Selamat datang di Sistem Informasi Pelayanan BPKH Wilayah X. Seluruh notifikasi real-time aktif dan berjalan lancar.',
    timestamp: '2026-05-25T01:00:00Z',
    read: false,
    type: 'INFO'
  },
  {
    id: 'notif-2',
    sender: 'PEMOHON',
    recipient: 'ADMIN',
    message: 'Permohonan Baru Masuk: BPKH10-26-0001 dari PT. Agro Lestari Sejahtera - Telaah Kawasan Hutan',
    timestamp: '2026-05-28T04:30:00Z',
    read: false,
    type: 'NEW_PERMOHONAN',
    permohonanId: 'BPKH10-26-0001'
  },
  {
    id: 'notif-3',
    sender: 'ADMIN',
    recipient: 'USER',
    message: 'Status permohonan BPKH10-26-0004 diperbarui menjadi SELESAI. Silakan isi survei kepuasan pelanggan untuk mengunduh dokumen hasil.',
    timestamp: '2026-05-26T08:00:00Z',
    read: false,
    type: 'STATUS_CHANGE',
    permohonanId: 'BPKH10-26-0004'
  }
];

export const INITIAL_PERMOHONAN: Permohonan[] = [
  {
    id: 'BPKH10-26-0001',
    namaPemohon: 'Budi Santoso, S.Hut.',
    instansi: 'PT. Agro Lestari Sejahtera',
    email: 'budi.santoso@agrolestari.co.id',
    noHp: '081234567890',
    alamat: 'Jl. Jenderal Sudirman No. 45, Balikpapan',
    keperluan: 'analisis_fungsi',
    keperluanLabel: 'Analisis Status dan Fungsi Kawasan',
    noSurat: '120/ALS-DIR/V/2026',
    tglPengajuan: '2026-05-28T04:30:00Z',
    slaEstimasiHari: 7,
    tglEstimasiSelesai: '2026-06-04T04:30:00Z',
    suratPermohonanName: 'surat_permohonan_telaah_ALS.pdf',
    suratPermohonanSize: '1.2 MB',
    shpFileName: 'area_konsesi_agro_lestari.rar',
    shpFileSize: '4.5 MB',
    status: 'PENDING',
    statusCatatan: 'Berkas permohonan telah diterima oleh sistem informasi pelayanan BPKH Wilayah X. Sedang mengantri untuk diverifikasi keaslian administrasi dan kelayakan file spasial (SHP).',
    surveyFilled: false,
  },
  {
    id: 'BPKH10-26-0002',
    namaPemohon: 'Ir. Ahmad Fauzi',
    instansi: 'Dinas Pekerjaan Umum & Tata Ruang Kab. Kutai',
    email: 'dputr.kukarnet@go.id',
    noHp: '081199887766',
    alamat: 'Kawasan Perkantoran Pemerintah Daerah Bukit Pelangi, Kutai Kartanegara',
    keperluan: 'cek_status',
    keperluanLabel: 'Cek Status Kawasan',
    noSurat: '600/142/DPUTR-KUKAR/V/2026',
    tglPengajuan: '2026-05-25T08:15:00Z',
    slaEstimasiHari: 3,
    tglEstimasiSelesai: '2026-05-28T08:15:00Z',
    suratPermohonanName: 'Surat_Klarifikasi_Batas_Jalan_PU.pdf',
    suratPermohonanSize: '840 KB',
    shpFileName: 'shp_rencana_trase_jalan_provinsi.zip',
    shpFileSize: '2.1 MB',
    status: 'DIPROSES',
    statusCatatan: 'Kelayakan berkas lengkap. Saat ini staf teknis BPKH Wilayah X sedang melakukan Overlay (tumpang-susun) wilayah objek pada peta dasar penunjukan kawasan hutan terbaru menggunakan SIG.',
    tglDiproses: '2026-05-26T02:00:00Z',
    surveyFilled: false
  },
  {
    id: 'BPKH10-26-0003',
    namaPemohon: 'Dewi Lestari, S.Si.',
    instansi: 'Kelompok Tani Hutan (KTH) Sumber Makmur',
    email: 'dewi.lestari@kthsumbermakmur.org',
    noHp: '085277665544',
    alamat: 'Desa Mentawir, Kec. Sepaku, Penajam Paser Utara',
    keperluan: 'tora_pptpkh',
    keperluanLabel: 'Permohonan Data PPTPKH / TORA',
    noSurat: '04/KTH-SM/IV/2026',
    tglPengajuan: '2026-05-18T03:00:00Z',
    slaEstimasiHari: 14,
    tglEstimasiSelesai: '2026-06-01T03:00:00Z',
    suratPermohonanName: 'permohonan_identifikasi_konflik_tanah.pdf',
    suratPermohonanSize: '1.9 MB',
    shpFileName: 'polygon_garapan_tambak_rakyat.rar',
    shpFileSize: '1.1 MB',
    status: 'SELESAI',
    statusCatatan: 'Analisis lapangan dan telaah spasial konflik tenure telah rampung. Dokumen berita acara identifikasi dan rekomendasi tata batas kawasan hutan telah ditandatangani secara digital oleh Kepala Balai.',
    tglDiproses: '2026-05-19T09:00:00Z',
    tglSelesai: '2026-05-27T11:20:00Z',
    suratBalasanName: 'Surat_Hasil_Identifikasi_KTH_Sumber_Makmur.pdf',
    suratBalasanSize: '2.4 MB',
    shpBalasanName: 'peta_final_rekomendasi_sekat_tenure.zip',
    shpBalasanSize: '3.8 MB',
    
    // This record has completed the survey, so they can download directly!
    surveyFilled: true,
    surveySkor: 4,
    surveyKomentar: 'Pelayanan luar biasa, cepat dan responsif. Penggilaan batas tenurial masyarakat adat divisualisasikan dengan sangat jelas pada peta balasan.'
  },
  {
    id: 'BPKH10-26-0004',
    namaPemohon: 'Rian Hidayat',
    instansi: 'Kanwil Badan Pertanahan Nasional (BPN) Kaltim',
    email: 'kanwil.kaltim@bpn.go.id',
    noHp: '082155443322',
    alamat: 'Jl. Apel No. 12, Samarinda, Kalimantan Timur',
    keperluan: 'data_geospasial',
    keperluanLabel: 'Permohonan Data Geospasial',
    noSurat: 'HP.02.03/745-64/V/2026',
    tglPengajuan: '2026-05-22T02:10:00Z',
    slaEstimasiHari: 5,
    tglEstimasiSelesai: '2026-05-27T02:10:00Z',
    suratPermohonanName: 'BPN_minta_peta_statistis_hutan_lindung.pdf',
    suratPermohonanSize: '620 KB',
    shpFileName: 'rencana_hpl_transmigrasi.rar',
    shpFileSize: '1.8 MB',
    status: 'SELESAI',
    statusCatatan: 'Surat tanggapan penyajian ringkasan statistik tutupan hutan lindung balasan serta data spasial SHP hasil delineasi hutan telah terunggah.',
    tglDiproses: '2026-05-22T06:00:00Z',
    tglSelesai: '2026-05-26T08:00:00Z',
    suratBalasanName: 'Tanggapan_Penyajian_Info_Kawasan_BPN.pdf',
    suratBalasanSize: '1.7 MB',
    shpBalasanName: 'data_spatial_hutan_lindung_delineated.rar',
    shpBalasanSize: '5.2 MB',
    
    // This record has completed everything except the survey!
    // The user MUST fill the survey first before they can download this.
    surveyFilled: false
  }
];
