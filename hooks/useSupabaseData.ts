"use client";
import { loadData } from "@/lib/loadData";
import { request } from "@/lib/preview";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { useToast } from "@/components/Toast";
import type { Kelas, Siswa, JenisPelanggaran, Pelanggaran } from "@/types";

export function useSupabaseData() {
  const { dispatch } = useApp();
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data from Supabase
  const fetchAllData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      dispatch({ type: "LOAD", payload: await loadData() });
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Gagal mengambil data";
      setError(errorMsg);
      showToast(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { isLoading, error, refetch: fetchAllData };
}

// Helper functions for CRUD operations with Supabase
export async function createKelasApi(nama: string): Promise<Kelas> {
  const res = await request("/api/kelas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama }),
  });
  if (!res.ok) throw new Error("Gagal menambah kelas");
  return res.json();
}

export async function updateKelasApi(id: string, nama: string): Promise<Kelas> {
  const res = await request("/api/kelas", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, nama }),
  });
  if (!res.ok) throw new Error("Gagal memperbarui kelas");
  return res.json();
}

export async function deleteKelasApi(id: string): Promise<void> {
  const res = await request("/api/kelas", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error("Gagal menghapus kelas");
}

export async function createSiswaApi(
  nis: string,
  nama: string,
  kelas_id: string | null,
  jenis_kelamin: "L" | "P",
): Promise<Siswa> {
  const res = await request("/api/siswa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nis, nama, kelas_id, jenis_kelamin }),
  });
  if (!res.ok) throw new Error("Gagal menambah siswa");
  return res.json();
}

export async function updateSiswaApi(
  id: string,
  nis: string,
  nama: string,
  kelas_id: string | null,
  jenis_kelamin: "L" | "P",
): Promise<Siswa> {
  const res = await request("/api/siswa", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, nis, nama, kelas_id, jenis_kelamin }),
  });
  if (!res.ok) throw new Error("Gagal memperbarui siswa");
  return res.json();
}

export async function deleteSiswaApi(id: string): Promise<void> {
  const res = await request("/api/siswa", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error("Gagal menghapus siswa");
}

export async function createJenisPelanggaranApi(
  nama: string,
  kategori: "Ringan" | "Sedang" | "Berat",
  poin: number,
  deskripsi?: string,
): Promise<JenisPelanggaran> {
  const res = await request("/api/jenis-pelanggaran", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama, kategori, poin, deskripsi }),
  });
  if (!res.ok) throw new Error("Gagal menambah jenis pelanggaran");
  return res.json();
}

export async function updateJenisPelanggaranApi(
  id: string,
  nama: string,
  kategori: "Ringan" | "Sedang" | "Berat",
  poin: number,
  deskripsi?: string,
): Promise<JenisPelanggaran> {
  const res = await request("/api/jenis-pelanggaran", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, nama, kategori, poin, deskripsi }),
  });
  if (!res.ok) throw new Error("Gagal memperbarui jenis pelanggaran");
  return res.json();
}

export async function deleteJenisPelanggaranApi(id: string): Promise<void> {
  const res = await request("/api/jenis-pelanggaran", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error("Gagal menghapus jenis pelanggaran");
}

export async function createPelanggaranApi(
  siswa_id: string,
  pelanggaran_id: string | null,
  poin: number,
  tanggal: string,
  keterangan?: string,
  pencatat?: string,
  status: "Diproses" | "Selesai" = "Diproses",
): Promise<Pelanggaran> {
  const res = await request("/api/pelanggaran", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      siswa_id,
      pelanggaran_id,
      poin,
      tanggal,
      keterangan,
      pencatat,
      status,
    }),
  });
  if (!res.ok) throw new Error("Gagal menambah pelanggaran");
  return res.json();
}

export async function updatePelanggaranApi(
  id: string,
  siswa_id: string,
  pelanggaran_id: string | null,
  poin: number,
  tanggal: string,
  keterangan?: string,
  pencatat?: string,
  status?: "Diproses" | "Selesai",
): Promise<Pelanggaran> {
  const res = await request("/api/pelanggaran", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id,
      siswa_id,
      pelanggaran_id,
      poin,
      tanggal,
      keterangan,
      pencatat,
      status,
    }),
  });
  if (!res.ok) throw new Error("Gagal memperbarui pelanggaran");
  return res.json();
}

export async function deletePelanggaranApi(id: string): Promise<void> {
  const res = await request("/api/pelanggaran", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error("Gagal menghapus pelanggaran");
}
