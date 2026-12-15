"use client";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { useToast } from "../Toast";
import DeleteConfirm from "../DeleteConfirm";
import { Plus, Pencil, Trash2, Building2, Users } from "lucide-react";
import type { Kelas } from "@/types";
import {
  createKelasApi,
  updateKelasApi,
  deleteKelasApi,
} from "@/hooks/useSupabaseData";

export default function KelasPage() {
  const { state, dispatch } = useApp();
  const totals = useMemo(() => {
    const result = new Map<string, number>();
    for (const student of state.dataSiswa)
      result.set(student.kelas_id, (result.get(student.kelas_id) ?? 0) + 1);
    return result;
  }, [state.dataSiswa]);
  const { showToast } = useToast();

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Kelas | null>(null);
  const [deleteItem, setDeleteItem] = useState<Kelas | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [namaKelas, setNamaKelas] = useState("");

  function openAdd() {
    setEditItem(null);
    setNamaKelas("");
    setShowModal(true);
  }

  function openEdit(k: Kelas) {
    setEditItem(k);
    setNamaKelas(k.nama);
    setShowModal(true);
  }

  async function handleSave() {
    if (!namaKelas.trim()) {
      showToast("Nama kelas harus diisi", "error");
      return;
    }
    setIsLoading(true);
    try {
      if (editItem) {
        const updated = await updateKelasApi(editItem.id, namaKelas.trim());
        dispatch({ type: "UPDATE_KELAS", payload: updated });
        showToast("Kelas berhasil diperbarui");
      } else {
        const added = await createKelasApi(namaKelas.trim());
        dispatch({ type: "ADD_KELAS", payload: added });
        showToast("Kelas berhasil ditambahkan");
      }
      setShowModal(false);
    } catch (error: any) {
      showToast(error.message || "Terjadi kesalahan", "error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteItem) return;
    setIsLoading(true);
    try {
      await deleteKelasApi(deleteItem.id);
      dispatch({ type: "DELETE_KELAS", payload: deleteItem.id });
      showToast("Kelas berhasil dihapus");
    } catch (error: any) {
      showToast(error.message || "Gagal menghapus kelas", "error");
    } finally {
      setIsLoading(false);
      setDeleteItem(null);
    }
  }

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-800">Daftar Kelas</h3>
          <button
            onClick={openAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
          >
            <Plus className="w-5 h-5" />
            Tambah Kelas
          </button>
        </div>

        {state.dataKelas.length === 0 ? (
          <p className="text-slate-400 text-center py-12">
            Belum ada data kelas. Klik &quot;Tambah Kelas&quot; untuk
            menambahkan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Nama Kelas
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Jumlah Siswa
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {state.dataKelas.map((k, i) => {
                  const count = totals.get(k.id) ?? 0;
                  return (
                    <tr key={k.id} className="hover:bg-slate-50">
                      <td
                        data-label="No"
                        className="px-6 py-4 text-sm text-slate-600"
                      >
                        {i + 1}
                      </td>
                      <td data-label="Nama Kelas" className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="font-medium text-slate-800">
                            {k.nama}
                          </span>
                        </div>
                      </td>
                      <td data-label="Jumlah Siswa" className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                          <Users className="w-4 h-4" />
                          {count} Siswa
                        </span>
                      </td>
                      <td data-label="Aksi" className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            aria-label="Edit"
                            onClick={() => openEdit(k)}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Pencil className="w-5 h-5 text-blue-600" />
                          </button>
                          <button
                            aria-label="Hapus"
                            onClick={() => setDeleteItem(k)}
                            className="p-2 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5 text-rose-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="absolute inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800">
                {editItem ? "Edit Kelas" : "Tambah Kelas"}
              </h3>
              <button
                aria-label="Tutup"
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Nama Kelas
              </label>
              <input
                type="text"
                value={namaKelas}
                onChange={(e) => setNamaKelas(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500"
                placeholder="Contoh: X IPA 1"
                autoFocus
              />
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                aria-label="Tutup"
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-medium"
              >
                {isLoading ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteItem && (
        <DeleteConfirm
          message={`Apakah Anda yakin ingin menghapus kelas "${deleteItem.nama}"?`}
          isLoading={isLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
        />
      )}
    </div>
  );
}
