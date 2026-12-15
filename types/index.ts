export type UserRole = "Administrator" | "User";

export interface Kelas {
  id: string;
  nama: string;
  created_at: string;
}

export interface Siswa {
  id: string;
  nis: string;
  nama: string;
  kelas_id: string;
  kelas_nama: string;
  jenis_kelamin: "L" | "P";
  created_at: string;
}

export interface JenisPelanggaran {
  id: string;
  nama: string;
  kategori: "Ringan" | "Sedang" | "Berat";
  poin: number;
  deskripsi?: string;
  created_at: string;
}

export interface Pelanggaran {
  id: string;
  tanggal: string;
  siswa_id: string;
  siswa_nama: string;
  kelas_id: string;
  kelas_nama: string;
  pelanggaran_id: string;
  pelanggaran_nama: string;
  poin: number;
  keterangan?: string;
  pencatat?: string;
  status: "Diproses" | "Selesai";
  created_at: string;
}

export type ModalType = "kelas" | "siswa" | "jenis" | "pelanggaran" | null;
export type PageType = "beranda" | "kelas" | "siswa" | "jenis" | "pelanggaran" | "laporan";
