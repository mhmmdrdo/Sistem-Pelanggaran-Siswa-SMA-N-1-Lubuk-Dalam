"use client";
import { usePagination } from "../Pagination";
import { useState, useRef } from "react";
import { useApp } from "@/lib/store";
import { useToast } from "../Toast";
import DeleteConfirm from "../DeleteConfirm";
import { Plus, Pencil, Trash2, Upload, Tag, X } from "lucide-react";
import type { JenisPelanggaran } from "@/types";
import {
  createJenisPelanggaranApi,
  updateJenisPelanggaranApi,
  deleteJenisPelanggaranApi,
} from "@/hooks/useSupabaseData";

const KATEGORI_COLORS: Record<string, string> = {
  Ringan: "bg-emerald-100 text-emerald-700",
  Sedang: "bg-amber-100 text-amber-700",
  Berat: "bg-rose-100 text-rose-700",
};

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

export default function JenisPage() {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<JenisPelanggaran | null>(null);
  const [deleteItem, setDeleteItem] = useState<JenisPelanggaran | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({
    nama: "",
    kategori: "" as "Ringan" | "Sedang" | "Berat" | "",
    poin: "",
    deskripsi: "",
  });

  // Import
  const [showImport, setShowImport] = useState(false);
  const [importData, setImportData] = useState<
    {
      nama: string;
      kategori: "Ringan" | "Sedang" | "Berat";
      poin: number;
      deskripsi: string;
    }[]
  >([]);
  const [importError, setImportError] = useState("");

  function openAdd() {
    setEditItem(null);
    setForm({ nama: "", kategori: "", poin: "", deskripsi: "" });
    setShowModal(true);
  }

  function openEdit(j: JenisPelanggaran) {
    setEditItem(j);
    setForm({
      nama: j.nama,
      kategori: j.kategori,
      poin: String(j.poin),
      deskripsi: j.deskripsi || "",
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.nama || !form.kategori || !form.poin) {
      showToast("Semua field wajib harus diisi", "error");
      return;
    }
    const poin = parseInt(form.poin);
    if (isNaN(poin) || poin <= 0) {
      showToast("Poin harus berupa angka positif", "error");
      return;
    }
    setIsLoading(true);
    try {
      if (editItem) {
        const updated = await updateJenisPelanggaranApi(
          editItem.id,
          form.nama,
          form.kategori as "Ringan" | "Sedang" | "Berat",
          poin,
          form.deskripsi,
        );
        dispatch({ type: "UPDATE_JENIS", payload: updated });
        showToast("Jenis pelanggaran berhasil diperbarui");
      } else {
        const added = await createJenisPelanggaranApi(
          form.nama,
          form.kategori as "Ringan" | "Sedang" | "Berat",
          poin,
          form.deskripsi,
        );
        dispatch({ type: "ADD_JENIS", payload: added });
        showToast("Jenis pelanggaran berhasil ditambahkan");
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
      await deleteJenisPelanggaranApi(deleteItem.id);
      dispatch({ type: "DELETE_JENIS", payload: deleteItem.id });
      showToast("Jenis pelanggaran berhasil dihapus");
    } catch (error: any) {
      showToast(error.message || "Gagal menghapus jenis pelanggaran", "error");
    } finally {
      setIsLoading(false);
      setDeleteItem(null);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError("");
    setImportData([]);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const csv = ev.target?.result as string;
        const lines = csv.trim().split("\n");
        if (lines.length < 2) {
          setImportError(
            "File CSV harus memiliki minimal header dan 1 baris data",
          );
          return;
        }
        const headers = lines[0]
          .toLowerCase()
          .split(",")
          .map((h) => h.trim());
        if (!["nama", "kategori", "poin"].every((h) => headers.includes(h))) {
          setImportError("Header CSV harus berisi: Nama, Kategori, Poin");
          return;
        }
        const namaIdx = headers.indexOf("nama");
        const kategoriIdx = headers.indexOf("kategori");
        const poinIdx = headers.indexOf("poin");
        const deskripsiIdx = headers.indexOf("deskripsi");
        const result: typeof importData = [];
        for (let i = 1; i < lines.length; i++) {
          const vals = lines[i].split(",").map((v) => v.trim());
          if (!vals[namaIdx] || !vals[kategoriIdx] || !vals[poinIdx]) {
            setImportError(`Baris ${i + 1} tidak lengkap`);
            return;
          }
          const poin = parseInt(vals[poinIdx]);
          if (isNaN(poin) || poin <= 0) {
            setImportError(`Baris ${i + 1}: Poin harus angka positif`);
            return;
          }
          if (!["Ringan", "Sedang", "Berat"].includes(vals[kategoriIdx])) {
            setImportError(
              `Baris ${i + 1}: Kategori harus Ringan, Sedang, atau Berat`,
            );
            return;
          }
          result.push({
            nama: vals[namaIdx],
            kategori: vals[kategoriIdx] as "Ringan" | "Sedang" | "Berat",
            poin,
            deskripsi: deskripsiIdx >= 0 ? vals[deskripsiIdx] || "" : "",
          });
        }
        setImportData(result);
      } catch {
        setImportError("Error membaca file CSV");
      }
    };
    reader.readAsText(file);
  }

  async function processImport() {
    setIsLoading(true);
    try {
      for (const row of importData) {
        const added = await createJenisPelanggaranApi(
          row.nama,
          row.kategori,
          row.poin,
          row.deskripsi,
        );
        dispatch({ type: "ADD_JENIS", payload: added });
      }
      showToast(`${importData.length} jenis pelanggaran berhasil diimport`);
      setShowImport(false);
      setImportData([]);
    } catch (error: any) {
      showToast(error.message || "Gagal mengimport data", "error");
    } finally {
      setIsLoading(false);
    }
  }

  const { start, end, controls } = usePagination(state.dataJenis.length, "");
  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-800">Jenis Pelanggaran</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowImport(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Upload className="w-5 h-5" /> Import CSV
            </button>
            <button
              onClick={openAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Plus className="w-5 h-5" /> Tambah Jenis
            </button>
          </div>
        </div>

        {state.dataJenis.length === 0 ? (
          <p className="text-slate-400 text-center py-12">
            Belum ada jenis pelanggaran.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table tabIndex={-1} className="w-full focus:outline-none">
              <thead className="bg-slate-50">
                <tr>
                  {["No", "Nama Pelanggaran", "Kategori", "Poin", "Aksi"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {state.dataJenis.slice(start, end).map((j, i) => (
                  <tr key={j.id} className="hover:bg-slate-50">
                    <td
                      data-label="No"
                      className="px-6 py-4 text-sm text-slate-600"
                    >
                      {start + i + 1}
                    </td>
                    <td data-label="Pelanggaran" className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                          <Tag className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{j.nama}</p>
                          {j.deskripsi && (
                            <p className="text-sm text-slate-500">
                              {j.deskripsi}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td data-label="Kategori" className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 ${KATEGORI_COLORS[j.kategori] || "bg-slate-100 text-slate-700"} rounded-full text-sm font-medium`}
                      >
                        {j.kategori}
                      </span>
                    </td>
                    <td data-label="Poin" className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                        {j.poin} Poin
                      </span>
                    </td>
                    <td data-label="Aksi" className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          aria-label="Edit"
                          onClick={() => openEdit(j)}
                          className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Pencil className="w-5 h-5 text-blue-600" />
                        </button>
                        <button
                          aria-label="Hapus"
                          onClick={() => setDeleteItem(j)}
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="absolute inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800">
                {editItem
                  ? "Edit Jenis Pelanggaran"
                  : "Tambah Jenis Pelanggaran"}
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
              <Field label="Nama Pelanggaran">
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Nama pelanggaran"
                />
              </Field>
              <Field label="Kategori">
                <select
                  value={form.kategori}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      kategori: e.target.value as
                        "Ringan" | "Sedang" | "Berat" | "",
                    })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="">Pilih Kategori</option>
                  {["Ringan", "Sedang", "Berat"].map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Poin">
                <input
                  type="number"
                  value={form.poin}
                  onChange={(e) => setForm({ ...form, poin: e.target.value })}
                  min="1"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Poin pelanggaran"
                />
              </Field>
              <Field label="Deskripsi (opsional)">
                <textarea
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Deskripsi pelanggaran"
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

      {/* Import Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowImport(false)}
          />
          <div className="absolute inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-800">
                Import Jenis Pelanggaran (CSV)
              </h3>
              <button
                aria-label="Tutup"
                onClick={() => setShowImport(false)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <h4 className="font-semibold text-slate-800 mb-3">
                  Format CSV:
                </h4>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <code className="text-xs text-slate-600 whitespace-pre">{`Nama,Kategori,Poin,Deskripsi\nTerlambat,Ringan,5,Siswa datang terlambat\nBerkelahi,Berat,50,Terlibat perkelahian`}</code>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  * Kategori: Ringan, Sedang, atau Berat. Deskripsi opsional.
                </p>
              </div>
              <Field label="Pilih File CSV">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl"
                />
              </Field>
              {importError && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                  <p className="text-sm text-rose-700">
                    <strong>Error:</strong> {importError}
                  </p>
                </div>
              )}
              {importData.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-800 mb-2">
                    Preview ({importData.length} data):
                  </h4>
                  <div className="bg-slate-50 rounded-xl border border-slate-200 max-h-48 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200">
                          {["Nama", "Kategori", "Poin", "Deskripsi"].map(
                            (h) => (
                              <th
                                key={h}
                                className="text-left py-2 px-3 text-slate-500"
                              >
                                {h}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {importData.map((r, i) => (
                          <tr key={i} className="hover:bg-slate-100">
                            <td className="py-2 px-3">{r.nama}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs ${KATEGORI_COLORS[r.kategori]}`}
                              >
                                {r.kategori}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-medium">{r.poin}</td>
                            <td className="py-2 px-3 text-slate-500">
                              {r.deskripsi || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                aria-label="Tutup"
                onClick={() => setShowImport(false)}
                className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={processImport}
                disabled={importData.length === 0 || isLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-medium"
              >
                {isLoading ? "Mengimport..." : "Import Data"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteItem && (
        <DeleteConfirm
          message={`Apakah Anda yakin ingin menghapus jenis pelanggaran "${deleteItem.nama}"?`}
          isLoading={isLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
        />
      )}
    </div>
  );
}
