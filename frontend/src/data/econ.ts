/** Financial & economic literacy modules. Mastery is stored as mastery['econ:<id>'] (0–4). */
export interface EconModule { id: string; group: 'Dasar' | 'Kebanksentralan (BI)' | 'Sektor jasa keuangan (OJK)'; title: string; focus: string }

export const ECON_MODULES: EconModule[] = [
  { id: 'macro', group: 'Dasar', title: 'Ekonomi makro dasar', focus: 'PDB, inflasi, neraca pembayaran, kebijakan fiskal vs moneter' },
  { id: 'bi-inst', group: 'Kebanksentralan (BI)', title: 'Kelembagaan & tujuan BI', focus: 'Tujuan pasca UU P2SK, RDG, independensi' },
  { id: 'bi-mon', group: 'Kebanksentralan (BI)', title: 'Kebijakan moneter', focus: 'ITF, BI-Rate, jalur transmisi, disagregasi inflasi' },
  { id: 'bi-fx', group: 'Kebanksentralan (BI)', title: 'Nilai tukar & operasi moneter', focus: 'Intervensi, instrumen OM, NPI' },
  { id: 'bi-pay', group: 'Kebanksentralan (BI)', title: 'Sistem pembayaran & Rupiah', focus: 'QRIS, BI-FAST, SNAP, BSPI, pengelolaan uang Rupiah' },
  { id: 'bi-ssk', group: 'Kebanksentralan (BI)', title: 'Stabilitas sistem keuangan', focus: 'Makroprudensial, KSSK, peran LPS & OJK' },
  { id: 'bi-reg', group: 'Kebanksentralan (BI)', title: 'Regional, syariah & isu terkini', focus: 'Ekonomi Aceh, ekonomi syariah, keputusan RDG terakhir' },
  { id: 'ojk-inst', group: 'Sektor jasa keuangan (OJK)', title: 'Kelembagaan & fungsi OJK', focus: 'Fungsi pengaturan & pengawasan terintegrasi pasca P2SK' },
  { id: 'ojk-bank', group: 'Sektor jasa keuangan (OJK)', title: 'Perbankan & rasio keuangan', focus: 'CAR, NPL, LDR, BOPO, ROA (latih hitung)' },
  { id: 'ojk-cap', group: 'Sektor jasa keuangan (OJK)', title: 'Pasar modal', focus: 'Instrumen, pelaku, prinsip keterbukaan' },
  { id: 'ojk-iknb', group: 'Sektor jasa keuangan (OJK)', title: 'IKNB, fintech & aset kripto', focus: 'Asuransi, dana pensiun, pembiayaan, pindar, ITSK' },
  { id: 'ojk-cons', group: 'Sektor jasa keuangan (OJK)', title: 'Literasi & perlindungan konsumen', focus: 'SNLIK, pengaduan, aktivitas keuangan ilegal' },
]
