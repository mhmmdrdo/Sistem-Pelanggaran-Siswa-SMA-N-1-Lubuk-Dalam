"use client";
import StudentPicker from "../StudentPicker";
import { usePagination } from "../Pagination";
import { useState, useMemo } from "react";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import { useToast } from "../Toast";
import DeleteConfirm from "../DeleteConfirm";
import { Plus, Pencil, Trash2, AlertTriangle, X, Search } from "lucide-react";
import type { Pelanggaran } from "@/types";
import {
  createPelanggaranApi,
  updatePelanggaranApi,
  deletePelanggaranApi,
} from "@/hooks/useSupabaseData";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function PelanggaranPage({
  adding = false,
}: {
  adding?: boolean;
}) {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();

  const [showModal, setShowModal] = useState(adding);
  const [editItem, setEditItem] = useState<Pelanggaran | null>(null);
  const [deleteItem, setDeleteItem] = useState<Pelanggaran | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Search on the main table (nama, NIS, kelas, jenis pelanggaran, dll)
  const [tableSearchQuery, setTableSearchQuery] = useState("");

  // Checkbox selection state for bulk delete
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const [form, setForm] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    siswa_id: "",
    pelanggaran_id: "",
    keterangan: "",
    pencatat: "",
    status: "Diproses" as "Diproses" | "Selesai",
  });

  const sorted = useMemo(
    () =>
      [...state.dataPelanggaran].sort(
        (a, b) =>
          b.tanggal.localeCompare(a.tanggal) ||
          b.created_at.localeCompare(a.created_at),
      ),
    [state.dataPelanggaran],
  );
  const byId = useMemo(
    () => new Map(state.dataSiswa.map((s) => [s.id, s])),
    [state.dataSiswa],
  );

  // Table search: cari berdasarkan nama siswa, NIS/NISN, kelas, atau jenis pelanggaran
  const filteredData = useMemo(() => {
    if (!tableSearchQuery.trim()) return sorted;
    const query = tableSearchQuery.toLowerCase();
    return sorted.filter((p) => {
      const siswa = byId.get(p.siswa_id);
      return (
        p.siswa_nama?.toLowerCase().includes(query) ||
        p.kelas_nama?.toLowerCase().includes(query) ||
        p.pelanggaran_nama?.toLowerCase().includes(query) ||
        siswa?.nis?.toLowerCase().includes(query)
      );
    });
  }, [sorted, tableSearchQuery, byId]);

  const { start, end, controls } = usePagination(
    filteredData.length,
    tableSearchQuery,
  );
  const visible = filteredData.slice(start, end);
  const isAllSelected =
    visible.length > 0 && visible.every((p) => selectedIds.has(p.id));
  const isSomeSelected = visible.some((p) => selectedIds.has(p.id));

  function toggleSelectAll() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (isAllSelected) {
        // Uncheck only the ones currently visible (respecting the active search)
        visible.forEach((p) => next.delete(p.id));
      } else {
        visible.forEach((p) => next.add(p.id));
      }
      return next;
    });
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openAdd() {
    setEditItem(null);
    setForm({
      tanggal: new Date().toISOString().split("T")[0],
      siswa_id: "",
      pelanggaran_id: "",
      keterangan: "",
      pencatat: "",
      status: "Diproses",
    });
    setShowModal(true);
  }

  function openEdit(p: Pelanggaran) {
    setEditItem(p);
    setForm({
      tanggal: p.tanggal,
      siswa_id: p.siswa_id,
      pelanggaran_id: p.pelanggaran_id,
      keterangan: p.keterangan || "",
      pencatat: p.pencatat || "",
      status: p.status || "Diproses",
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.tanggal || !form.siswa_id || !form.pelanggaran_id) {
      showToast("Semua field wajib harus diisi", "error");
      return;
    }
    const siswa = byId.get(form.siswa_id);
    const jenis = state.dataJenis.find((j) => j.id === form.pelanggaran_id);

    if (!siswa || !jenis) {
      showToast("Data siswa atau jenis pelanggaran tidak ditemukan", "error");
      return;
    }

    setIsLoading(true);
    try {
      if (editItem) {
        const updated = await updatePelanggaranApi(
          editItem.id,
          siswa.id,
          jenis.id,
          jenis.poin,
          form.tanggal,
          form.keterangan,
          form.pencatat,
          form.status,
        );
        dispatch({ type: "UPDATE_PELANGGARAN", payload: updated });
        showToast("Pelanggaran berhasil diperbarui");
      } else {
        const added = await createPelanggaranApi(
          siswa.id,
          jenis.id,
          jenis.poin,
          form.tanggal,
          form.keterangan,
          form.pencatat,
          form.status,
        );
        dispatch({ type: "ADD_PELANGGARAN", payload: added });
        showToast("Pelanggaran berhasil dicatat");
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
      await deletePelanggaranApi(deleteItem.id);
      dispatch({ type: "DELETE_PELANGGARAN", payload: deleteItem.id });
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteItem.id);
        return next;
      });
      showToast("Pelanggaran berhasil dihapus");
    } catch (error: any) {
      showToast(error.message || "Gagal menghapus pelanggaran", "error");
    } finally {
      setIsLoading(false);
      setDeleteItem(null);
    }
  }

  async function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    setIsBulkDeleting(true);
    const ids = Array.from(selectedIds);
    try {
      // Hapus satu per satu ke API, lalu update state sekali di akhir
      await Promise.all(ids.map((id) => deletePelanggaranApi(id)));
      ids.forEach((id) =>
        dispatch({ type: "DELETE_PELANGGARAN", payload: id }),
      );
      showToast(`${ids.length} data pelanggaran berhasil dihapus`);
      setSelectedIds(new Set());
    } catch (error: any) {
      showToast(error.message || "Gagal menghapus data terpilih", "error");
    } finally {
      setIsBulkDeleting(false);
      setShowBulkDeleteConfirm(false);
    }
  }

  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-bold text-slate-800">Data Pelanggaran Siswa</h3>
            <button
              onClick={openAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Plus className="w-5 h-5" />
              Catat Pelanggaran
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={tableSearchQuery}
                onChange={(e) => setTableSearchQuery(e.target.value)}
                placeholder="Cari nama, NIS, kelas, jenis…"
                className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
            {selectedIds.size > 0 && (
              <button
                onClick={() => setShowBulkDeleteConfirm(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02] whitespace-nowrap"
              >
                <Trash2 className="w-5 h-5" />
                Hapus Terpilih ({selectedIds.size})
              </button>
            )}
          </div>
        </div>

        {filteredData.length === 0 ? (
          <p className="text-slate-400 text-center py-12">
            {tableSearchQuery
              ? "Tidak ada data pelanggaran yang cocok dengan pencarian."
              : "Belum ada data pelanggaran."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table tabIndex={-1} className="w-full focus:outline-none">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left w-10">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua di halaman ini"
                      title="Pilih semua di halaman ini"
                      checked={isAllSelected}
                      ref={(el) => {
                        if (el)
                          el.indeterminate = !isAllSelected && isSomeSelected;
                      }}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-300 cursor-pointer"
                    />
                  </th>
                  {[
                    "No",
                    "Tanggal",
                    "Siswa",
                    "Kelas",
                    "Pelanggaran",
                    "Poin",
                    "Status",
                    "Aksi",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visible.map((p, i) => (
                  <tr
                    key={p.id}
                    className={`hover:bg-slate-50 ${selectedIds.has(p.id) ? "bg-indigo-50/60" : ""}`}
                  >
                    <td data-label="Pilih" className="px-6 py-4">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${p.siswa_nama}`}
                        checked={selectedIds.has(p.id)}
                        onChange={() => toggleSelectOne(p.id)}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-300 cursor-pointer"
                      />
                    </td>
                    <td
                      data-label="No"
                      className="px-6 py-4 text-sm text-slate-600"
                    >
                      {start + i + 1}
                    </td>
                    <td
                      data-label="Tanggal"
                      className="px-6 py-4 text-slate-600"
                    >
                      {formatDate(p.tanggal)}
                    </td>
                    <td
                      data-label="Siswa"
                      className="px-6 py-4 font-medium text-slate-800"
                    >
                      {p.siswa_nama}
                    </td>
                    <td data-label="Kelas" className="px-6 py-4 text-slate-600">
                      {p.kelas_nama}
                    </td>
                    <td data-label="Pelanggaran" className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {p.pelanggaran_nama}
                      </p>
                      {p.keterangan && (
                        <p className="text-sm text-slate-500">{p.keterangan}</p>
                      )}
                    </td>
                    <td data-label="Poin" className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-bold">
                        +{p.poin} Poin
                      </span>
                    </td>
                    <td data-label="Status" className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                          p.status === "Selesai"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td data-label="Aksi" className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          aria-label="Edit"
                          onClick={() => openEdit(p)}
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Pencil className="w-5 h-5 text-blue-600" />
                        </button>
                        <button
                          aria-label="Hapus"
                          onClick={() => setDeleteItem(p)}
                          className="p-2 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5 text-rose-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {controls}
      </div>

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="absolute inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800">
                {editItem ? "Edit Pelanggaran" : "Catat Pelanggaran"}
              </h3>
              <button
                aria-label="Tutup"
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <Field label="Tanggal">
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </Field>
              <StudentPicker
                students={state.dataSiswa}
                classes={state.dataKelas}
                selected={byId.get(form.siswa_id)}
                onChange={(siswa_id) =>
                  setForm((prev) => ({ ...prev, siswa_id }))
                }
              />
              <Field label="Jenis Pelanggaran">
                <select
                  value={form.pelanggaran_id}
                  onChange={(e) =>
                    setForm({ ...form, pelanggaran_id: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="">Pilih Jenis Pelanggaran</option>
                  {state.dataJenis.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.nama} ({j.poin} Poin)
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "Diproses" | "Selesai",
                    })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </Field>
              <Field label="Keterangan (opsional)">
                <textarea
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Keterangan tambahan"
                />
              </Field>
              <Field label="Pencatat Pelanggaran">
                <input
                  type="text"
                  value={form.pencatat}
                  onChange={(e) =>
                    setForm({ ...form, pencatat: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Nama pencatat"
                />
              </Field>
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

      {/* Konfirmasi hapus satu data */}
      {deleteItem && (
        <DeleteConfirm
          message={`Apakah Anda yakin ingin menghapus pelanggaran siswa "${deleteItem.siswa_nama}"?`}
          isLoading={isLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
        />
      )}

      {/* Konfirmasi hapus massal (checkbox) */}
      {showBulkDeleteConfirm && (
        <DeleteConfirm
          message={`Apakah Anda yakin ingin menghapus ${selectedIds.size} data pelanggaran yang dipilih?`}
          isLoading={isBulkDeleting}
          onConfirm={handleBulkDelete}
          onCancel={() => setShowBulkDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
