import { supabase } from "@/lib/supabase";
import type { Kelas, Siswa, JenisPelanggaran, Pelanggaran } from "@/types";

// ==================== KELAS ====================

export async function getKelas(): Promise<Kelas[]> {
  const { data, error } = await supabase
    .from("kelas")
    .select("*")
    .order("nama", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createKelas(nama: string): Promise<Kelas> {
  const { data, error } = await supabase
    .from("kelas")
    .insert({ nama })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateKelas(id: string, nama: string): Promise<Kelas> {
  const { data, error } = await supabase
    .from("kelas")
    .update({ nama })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteKelas(id: string): Promise<void> {
  const { error } = await supabase.from("kelas").delete().eq("id", id);
  if (error) throw error;
}

// ==================== SISWA ====================

export async function getSiswa(): Promise<Siswa[]> {
  const { data, error } = await supabase
    .from("siswa")
    .select(`
      *,
      kelas:kelas_id (nama)
    `)
    .order("nama", { ascending: true });

  if (error) throw error;

  return data.map((item: any) => ({
    id: item.id,
    nis: item.nis,
    nama: item.nama,
    kelas_id: item.kelas_id,
    kelas_nama: item.kelas?.nama || "",
    jenis_kelamin: item.jenis_kelamin as "L" | "P",
    created_at: item.created_at,
  }));
}

export async function createSiswa(
  nis: string,
  nama: string,
  kelasId: string | null,
  jenisKelamin: "L" | "P"
): Promise<Siswa> {
  const { data, error } = await supabase
    .from("siswa")
    .insert({ nis, nama, kelas_id: kelasId, jenis_kelamin: jenisKelamin })
    .select(`
      *,
      kelas:kelas_id (nama)
    `)
    .single();

  if (error) throw error;

  return {
    id: data.id,
    nis: data.nis,
    nama: data.nama,
    kelas_id: data.kelas_id,
    kelas_nama: data.kelas?.nama || "",
    jenis_kelamin: data.jenis_kelamin as "L" | "P",
    created_at: data.created_at,
  };
}

export async function updateSiswa(
  id: string,
  nis: string,
  nama: string,
  kelasId: string | null,
  jenisKelamin: "L" | "P"
): Promise<Siswa> {
  const { data, error } = await supabase
    .from("siswa")
    .update({ nis, nama, kelas_id: kelasId, jenis_kelamin: jenisKelamin })
    .eq("id", id)
    .select(`
      *,
      kelas:kelas_id (nama)
    `)
    .single();

  if (error) throw error;

  return {
    id: data.id,
    nis: data.nis,
    nama: data.nama,
    kelas_id: data.kelas_id,
    kelas_nama: data.kelas?.nama || "",
    jenis_kelamin: data.jenis_kelamin as "L" | "P",
    created_at: data.created_at,
  };
}

export async function deleteSiswa(id: string): Promise<void> {
  const { error } = await supabase.from("siswa").delete().eq("id", id);
  if (error) throw error;
}

// ==================== JENIS PELANGGARAN ====================

export async function getJenisPelanggaran(): Promise<JenisPelanggaran[]> {
  const { data, error } = await supabase
    .from("jenis_pelanggaran")
    .select("*")
    .order("nama", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createJenisPelanggaran(
  nama: string,
  kategori: "Ringan" | "Sedang" | "Berat",
  poin: number,
  deskripsi?: string
): Promise<JenisPelanggaran> {
  const { data, error } = await supabase
    .from("jenis_pelanggaran")
    .insert({ nama, kategori, poin, deskripsi })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateJenisPelanggaran(
  id: string,
  nama: string,
  kategori: "Ringan" | "Sedang" | "Berat",
  poin: number,
  deskripsi?: string
): Promise<JenisPelanggaran> {
  const { data, error } = await supabase
    .from("jenis_pelanggaran")
    .update({ nama, kategori, poin, deskripsi })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteJenisPelanggaran(id: string): Promise<void> {
  const { error } = await supabase.from("jenis_pelanggaran").delete().eq("id", id);
  if (error) throw error;
}

// ==================== PELANGGARAN ====================

export async function getPelanggaran(): Promise<Pelanggaran[]> {
  const { data, error } = await supabase
    .from("pelanggaran")
    .select(`
      *,
      siswa:siswa_id (
        nama,
        kelas_id,
        kelas:kelas_id (nama)
      ),
      jenis_pelanggaran:pelanggaran_id (nama)
    `)
    .order("tanggal", { ascending: false });

  if (error) throw error;

  return data.map((item: any) => ({
    id: item.id,
    tanggal: item.tanggal,
    siswa_id: item.siswa_id,
    siswa_nama: item.siswa?.nama || "",
    kelas_id: item.siswa?.kelas_id || "",
    kelas_nama: item.siswa?.kelas?.nama || "",
    pelanggaran_id: item.pelanggaran_id,
    pelanggaran_nama: item.jenis_pelanggaran?.nama || "",
    poin: item.poin,
    keterangan: item.keterangan,
    pencatat: item.pencatat,
    status: (item.status as "Diproses" | "Selesai") || "Diproses",
    created_at: item.created_at,
  }));
}

export async function createPelanggaran(
  siswaId: string,
  pelanggaranId: string | null,
  poin: number,
  tanggal: string,
  keterangan?: string,
  pencatat?: string,
  status: "Diproses" | "Selesai" = "Diproses"
): Promise<Pelanggaran> {
  const { data, error } = await supabase
    .from("pelanggaran")
    .insert({
      siswa_id: siswaId,
      pelanggaran_id: pelanggaranId,
      poin,
      tanggal,
      keterangan,
      pencatat,
      status,
    })
    .select(`
      *,
      siswa:siswa_id (
        nama,
        kelas_id,
        kelas:kelas_id (nama)
      ),
      jenis_pelanggaran:pelanggaran_id (nama)
    `)
    .single();

  if (error) throw error;

  return {
    id: data.id,
    tanggal: data.tanggal,
    siswa_id: data.siswa_id,
    siswa_nama: data.siswa?.nama || "",
    kelas_id: data.siswa?.kelas_id || "",
    kelas_nama: data.siswa?.kelas?.nama || "",
    pelanggaran_id: data.pelanggaran_id,
    pelanggaran_nama: data.jenis_pelanggaran?.nama || "",
    poin: data.poin,
    keterangan: data.keterangan,
    pencatat: data.pencatat,
    status: data.status as "Diproses" | "Selesai",
    created_at: data.created_at,
  };
}

export async function updatePelanggaran(
  id: string,
  siswaId: string,
  pelanggaranId: string | null,
  poin: number,
  tanggal: string,
  keterangan?: string,
  pencatat?: string,
  status?: "Diproses" | "Selesai"
): Promise<Pelanggaran> {
  const { data, error } = await supabase
    .from("pelanggaran")
    .update({
      siswa_id: siswaId,
      pelanggaran_id: pelanggaranId,
      poin,
      tanggal,
      keterangan,
      pencatat,
      ...(status !== undefined && { status }),
    })
    .eq("id", id)
    .select(`
      *,
      siswa:siswa_id (
        nama,
        kelas_id,
        kelas:kelas_id (nama)
      ),
      jenis_pelanggaran:pelanggaran_id (nama)
    `)
    .single();

  if (error) throw error;

  return {
    id: data.id,
    tanggal: data.tanggal,
    siswa_id: data.siswa_id,
    siswa_nama: data.siswa?.nama || "",
    kelas_id: data.siswa?.kelas_id || "",
    kelas_nama: data.siswa?.kelas?.nama || "",
    pelanggaran_id: data.pelanggaran_id,
    pelanggaran_nama: data.jenis_pelanggaran?.nama || "",
    poin: data.poin,
    keterangan: data.keterangan,
    pencatat: data.pencatat,
    status: (data.status as "Diproses" | "Selesai") || "Diproses",
    created_at: data.created_at,
  };
}

export async function deletePelanggaran(id: string): Promise<void> {
  const { error } = await supabase.from("pelanggaran").delete().eq("id", id);
  if (error) throw error;
}
