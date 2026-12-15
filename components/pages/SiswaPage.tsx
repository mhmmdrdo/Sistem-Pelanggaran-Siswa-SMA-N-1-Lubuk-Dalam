"use client";
import { usePagination } from "../Pagination";
import { useMemo, useState, useRef } from "react";
import { useApp } from "@/lib/store";
import { useToast } from "../Toast";
import DeleteConfirm from "../DeleteConfirm";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import type { Siswa } from "@/types";
import {
  createSiswaApi,
  updateSiswaApi,
  deleteSiswaApi,
} from "@/hooks/useSupabaseData";

export default function SiswaPage() {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Siswa | null>(null);
  const [deleteItem, setDeleteItem] = useState<Siswa | null>(null);
  const [filterKelas, setFilterKelas] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [form, setForm] = useState({
    nis: "",
    nama: "",
    kelas_id: "",
    jenis_kelamin: "" as "L" | "P" | "",
  });

  // Import state
  const [showImport, setShowImport] = useState(false);
  const [importData, setImportData] = useState<
    {
      nis: string;
      nama: string;
      kelas: string;
      kelasId: string;
      jk: "L" | "P";
    }[]
  >([]);
  const [importError, setImportError] = useState("");

  const points = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of state.dataPelanggaran)
      totals.set(p.siswa_id, (totals.get(p.siswa_id) ?? 0) + (p.poin || 0));
    return totals;
  }, [state.dataPelanggaran]);
  const filtered = useMemo(
    () =>
      filterKelas
        ? state.dataSiswa.filter((s) => s.kelas_id === filterKelas)
        : state.dataSiswa,
    [filterKelas, state.dataSiswa],
  );

  function openAdd() {
    setEditItem(null);
    setForm({ nis: "", nama: "", kelas_id: "", jenis_kelamin: "" });
    setShowModal(true);
  }

  function openEdit(s: Siswa) {
    setEditItem(s);
    setForm({
      nis: s.nis,
      nama: s.nama,
      kelas_id: s.kelas_id,
      jenis_kelamin: s.jenis_kelamin,
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.nis || !form.nama || !form.kelas_id || !form.jenis_kelamin) {
      showToast("Semua field harus diisi", "error");
      return;
    }
    const kelas = state.dataKelas.find((k) => k.id === form.kelas_id);
    setIsLoading(true);
    try {
      if (editItem) {
        const updated = await updateSiswaApi(
          editItem.id,
          form.nis,
          form.nama,
          form.kelas_id,
          form.jenis_kelamin as "L" | "P",
        );
        dispatch({ type: "UPDATE_SISWA", payload: updated });
        showToast("Siswa berhasil diperbarui");
      } else {
        const added = await createSiswaApi(
          form.nis,
          form.nama,
          form.kelas_id,
          form.jenis_kelamin as "L" | "P",
        );
        dispatch({ type: "ADD_SISWA", payload: added });
        showToast("Siswa berhasil ditambahkan");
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
      await deleteSiswaApi(deleteItem.id);
      dispatch({ type: "DELETE_SISWA", payload: deleteItem.id });
      showToast("Siswa berhasil dihapus");
    } catch (error: any) {
      showToast(error.message || "Gagal menghapus siswa", "error");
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
        const requiredHeaders = ["nis", "nama", "kelas", "jeniskelamin"];
        if (!requiredHeaders.every((h) => headers.includes(h))) {
          setImportError(
            "Header CSV harus berisi: NIS, Nama, Kelas, JenisKelamin",
          );
          return;
        }

        const nisIdx = headers.indexOf("nis");
        const namaIdx = headers.indexOf("nama");
        const kelasIdx = headers.indexOf("kelas");
        const jkIdx = headers.indexOf("jeniskelamin");
        const result: typeof importData = [];

        for (let i = 1; i < lines.length; i++) {
          const vals = lines[i].split(",").map((v) => v.trim());
          if (
            !vals[nisIdx] ||
            !vals[namaIdx] ||
            !vals[kelasIdx] ||
            !vals[jkIdx]
          ) {
            setImportError(`Baris ${i + 1} memiliki data yang tidak lengkap`);
            return;
          }
          const jk = vals[jkIdx].toUpperCase();
          if (jk !== "L" && jk !== "P") {
            setImportError(`Baris ${i + 1}: Jenis Kelamin harus L atau P`);
            return;
          }

          const kelasData = state.dataKelas.find(
            (k) => k.nama.toLowerCase() === vals[kelasIdx].toLowerCase(),
          );
          if (!kelasData) {
            setImportError(
              `Baris ${i + 1}: Kelas "${vals[kelasIdx]}" tidak ditemukan. Tambahkan kelas terlebih dahulu.`,
            );
            return;
          }

          result.push({
            nis: vals[nisIdx],
            nama: vals[namaIdx],
            kelas: vals[kelasIdx],
            kelasId: kelasData.id,
            jk: jk as "L" | "P",
          });
        }
        setImportData(result);
      } catch (err) {
        setImportError("Error membaca file CSV");
      }
    };
    reader.readAsText(file);
  }

  async function processImport() {
    setIsLoading(true);
    try {
      for (const row of importData) {
        const newSiswa = await createSiswaApi(
          row.nis,
          row.nama,
          row.kelasId,
          row.jk,
        );
        dispatch({ type: "ADD_SISWA", payload: newSiswa });
      }
      showToast(`${importData.length} siswa berhasil diimport`);
      setShowImport(false);
      setImportData([]);
    } catch (error: any) {
      showToast(error.message || "Gagal mengimport data", "error");
    } finally {
      setIsLoading(false);
    }
  }

  const { start, end, controls } = usePagination(filtered.length, filterKelas);
  return (
    <div className="fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-800">Daftar Siswa</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">Semua Kelas</option>
              {state.dataKelas.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowImport(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Upload className="w-5 h-5" />
              Import CSV
            </button>
            <button
              onClick={openAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Plus className="w-5 h-5" />
              Tambah Siswa
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-slate-400 text-center py-12">
            Belum ada data siswa.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table tabIndex={-1} className="w-full focus:outline-none">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "No",
                    "NIS",
                    "Nama Siswa",
                    "Kelas",
                    "Jenis Kelamin",
                    "Total Poin",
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
                {filtered.slice(start, end).map((s, i) => {
                  const totalPoin = points.get(s.id) ?? 0;
                  const poinClass =
                    totalPoin >= 100
                      ? "bg-rose-100 text-rose-700"
                      : totalPoin >= 50
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700";
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td
                        data-label="No"
                        className="px-6 py-4 text-sm text-slate-600"
                      >
                        {start + i + 1}
                      </td>
                      <td
                        data-label="NIS"
                        className="px-6 py-4 font-medium text-slate-800"
                      >
                        {s.nis}
                      </td>
                      <td data-label="Nama" className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 bg-gradient-to-br ${s.jenis_kelamin === "L" ? "from-blue-400 to-blue-600" : "from-pink-400 to-pink-600"} rounded-full flex items-center justify-center text-white font-bold`}
                          >
                            {s.nama.charAt(0)}
                          </div>
                          <span className="font-medium text-slate-800">
                            {s.nama}
                          </span>
                        </div>
                      </td>
                      <td
                        data-label="Kelas"
                        className="px-6 py-4 text-slate-600"
                      >
                        {s.kelas_nama || "-"}
                      </td>
                      <td data-label="Gender" className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 ${s.jenis_kelamin === "L" ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700"} rounded-full text-xs font-medium`}
                        >
                          {s.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                        </span>
                      </td>
                      <td data-label="Total Poin" className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 ${poinClass} rounded-full text-sm font-bold`}
                        >
                          {totalPoin} Poin
                        </span>
                      </td>
                      <td data-label="Aksi" className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            aria-label="Edit"
                            onClick={() => openEdit(s)}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Pencil className="w-5 h-5 text-blue-600" />
                          </button>
                          <button
                            aria-label="Hapus"
                            onClick={() => setDeleteItem(s)}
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
                {editItem ? "Edit Siswa" : "Tambah Siswa"}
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
              <Field label="NIS">
                <input
                  type="text"
                  value={form.nis}
                  onChange={(e) => setForm({ ...form, nis: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Nomor Induk Siswa"
                />
              </Field>
              <Field label="Nama Siswa">
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Nama lengkap siswa"
                />
              </Field>
              <Field label="Kelas">
                <select
                  value={form.kelas_id}
                  onChange={(e) =>
                    setForm({ ...form, kelas_id: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="">Pilih Kelas</option>
                  {state.dataKelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Jenis Kelamin">
                <select
                  value={form.jenis_kelamin}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      jenis_kelamin: e.target.value as "L" | "P" | "",
                    })
                  }
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="">Pilih Jenis Kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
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
                Import Data Siswa (CSV)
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
                  <code className="text-xs text-slate-600 whitespace-pre">{`NIS,Nama,Kelas,JenisKelamin\n10001,Adi Pratama,X IPA 1,L\n10002,Citra Dewi,X IPA 1,P`}</code>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  * Jenis Kelamin: L (Laki-laki) atau P (Perempuan)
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
                          {["NIS", "Nama", "Kelas", "JK"].map((h) => (
                            <th
                              key={h}
                              className="text-left py-2 px-3 text-slate-500"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {importData.map((r, i) => (
                          <tr key={i} className="hover:bg-slate-100">
                            <td className="py-2 px-3">{r.nis}</td>
                            <td className="py-2 px-3">{r.nama}</td>
                            <td className="py-2 px-3">{r.kelas}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-xs ${r.jk === "L" ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700"}`}
                              >
                                {r.jk === "L" ? "L" : "P"}
                              </span>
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
          message={`Apakah Anda yakin ingin menghapus siswa "${deleteItem.nama}"?`}
          isLoading={isLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteItem(null)}
        />
      )}
    </div>
  );
}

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
