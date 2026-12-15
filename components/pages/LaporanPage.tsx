"use client";
import { usePagination } from "../Pagination";
import { useState, useMemo } from "react";
import { useApp } from "@/lib/store";
import { Printer, Search } from "lucide-react";

export default function LaporanPage() {
  const { state } = useApp();
  const [jenisLaporan, setJenisLaporan] = useState<
    "kelas" | "jenis" | "detail"
  >("detail");
  const [filterKelas, setFilterKelas] = useState("");
  const [filterSiswa, setFilterSiswa] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Helper to get kelas_nama from kelas_id if p.kelas_nama is null
  const getKelasNama = (kelasId: string, kelasNamaFromData?: string) => {
    if (kelasNamaFromData) return kelasNamaFromData;
    const kelas = state.dataKelas.find((k) => k.id === kelasId);
    return kelas?.nama || "-";
  };

  // Filtered students based on search query
  const filteredSiswa = useMemo(() => {
    if (!searchQuery.trim()) return state.dataSiswa;
    const query = searchQuery.toLowerCase();
    return state.dataSiswa.filter(
      (s) =>
        s.nama.toLowerCase().includes(query) ||
        s.nis.toLowerCase().includes(query),
    );
  }, [state.dataSiswa, searchQuery]);

  // Apply filters
  const filtered = useMemo(() => {
    let result = state.dataPelanggaran;

    // Filter by kelas
    if (filterKelas) {
      result = result.filter((p) => p.kelas_id === filterKelas);
    }

    // Filter by siswa
    if (filterSiswa) {
      result = result.filter((p) => p.siswa_id === filterSiswa);
    }

    return result;
  }, [state.dataPelanggaran, filterKelas, filterSiswa]);

  // Get selected siswa name for title
  const selectedSiswaNama = filterSiswa
    ? state.dataSiswa.find((s) => s.id === filterSiswa)?.nama || "Semua Siswa"
    : "Semua Siswa";

  const selectedKelasNama = filterKelas
    ? state.dataKelas.find((k) => k.id === filterKelas)?.nama || "Semua Kelas"
    : "Semua Kelas";

  const title =
    jenisLaporan === "detail" && filterSiswa
      ? `Laporan Pelanggaran - ${selectedSiswaNama}`
      : `Laporan Pelanggaran - ${selectedKelasNama}`;

  // Group data for aggregated reports
  const rows = useMemo(() => {
    const grouped: Record<string, { count: number; poin: number }> =
      Object.create(null);
    if (jenisLaporan === "detail") return [];

    filtered.forEach((p) => {
      const key =
        jenisLaporan === "kelas"
          ? p.kelas_nama || "Unknown"
          : p.pelanggaran_nama || "Unknown";
      if (!grouped[key]) grouped[key] = { count: 0, poin: 0 };
      grouped[key].count++;
      grouped[key].poin += p.poin || 0;
    });

    return Object.entries(grouped).sort((a, b) => b[1].poin - a[1].poin);
  }, [filtered, jenisLaporan]);
  const totalCount = filtered.length;
  const totalPoin = useMemo(
    () => filtered.reduce((s, p) => s + (p.poin || 0), 0),
    [filtered],
  );

  function handlePrint() {
    const colLabel =
      jenisLaporan === "kelas"
        ? "Kelas"
        : jenisLaporan === "jenis"
          ? "Jenis Pelanggaran"
          : "Siswa";
    const countLabel =
      jenisLaporan === "kelas"
        ? "Jumlah Pelanggaran"
        : jenisLaporan === "jenis"
          ? "Jumlah Kasus"
          : "";
    let tableHTML = "";
    let printTitle = title;

    if (jenisLaporan === "detail") {
      tableHTML = `
        <table>
          <thead>
            <tr>
              <th>No</th><th>Tanggal</th><th>Nama Siswa</th><th>Kelas</th><th>Pelanggaran</th><th>Poin</th><th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((p, i) => `<tr><td>${i + 1}</td><td>${p.tanggal}</td><td>${p.siswa_nama}</td><td>${getKelasNama(p.kelas_id, p.kelas_nama)}</td><td>${p.pelanggaran_nama}</td><td>${p.poin}</td><td>${p.keterangan || "-"}</td></tr>`).join("")}
          </tbody>
          <tfoot>
            <tr><td colspan="5" style="text-align:right">TOTAL</td><td colspan="2">${totalPoin} Poin</td></tr>
          </tfoot>
        </table>
      `;

      // Add student info header when filtering by single student
      if (filterSiswa) {
        const siswa = state.dataSiswa.find((s) => s.id === filterSiswa);
        if (siswa) {
          printTitle = `Laporan Pelanggaran Siswa - ${siswa.nama}`;
          const nis = siswa.nis;
          const kelas = getKelasNama(siswa.kelas_id, siswa.kelas_nama);
          tableHTML = `
            <div style="margin-bottom: 20px; padding: 15px; background: #f0f4ff; border-radius: 8px;">
              <p style="margin: 5px 0;"><strong>Nama:</strong> ${siswa.nama}</p>
              <p style="margin: 5px 0;"><strong>NIS:</strong> ${nis}</p>
              <p style="margin: 5px 0;"><strong>Kelas:</strong> ${kelas}</p>
            </div>
            ${tableHTML}
          `;
        }
      }
    } else {
      tableHTML = `
        <table>
          <thead>
            <tr>
              <th>No</th><th>${colLabel}</th><th>${countLabel}</th><th>Total Poin</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(([key, d], i) => `<tr><td>${i + 1}</td><td>${key}</td><td>${d.count}</td><td>${d.poin} Poin</td></tr>`).join("")}
          </tbody>
          <tfoot>
            <tr><td colspan="2" style="text-align:right">TOTAL</td><td>${totalCount}</td><td>${totalPoin} Poin</td></tr>
          </tfoot>
        </table>
      `;
    }

    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html><html><head><title>${printTitle}</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 20px; }
        h1 { font-size: 22px; text-align: center; margin-bottom: 8px; }
        h2 { font-size: 14px; color: #666; text-align: center; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; font-weight: 600; font-size: 12px; text-transform: uppercase; }
        tfoot tr { background: #f8f9fa; font-weight: 600; }
        .student-info { background: #f0f4ff; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .student-info p { margin: 5px 0; }
      </style></head>
      <body>
        <h1>${printTitle}</h1>
        <h2>Dicetak: ${new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</h2>
        ${tableHTML}
      </body></html>
    `);
    win.document.close();
    win.print();
  }

  const { start, end, controls } = usePagination(
    jenisLaporan === "detail" ? filtered.length : rows.length,
    JSON.stringify([jenisLaporan, filterKelas, filterSiswa]),
  );
  return (
    <div className="fade-in">
      {/* Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6">
        <h3 className="font-bold text-slate-800 mb-4">Filter Laporan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Jenis Laporan
            </label>
            <select
              value={jenisLaporan}
              onChange={(e) =>
                setJenisLaporan(e.target.value as "kelas" | "jenis" | "detail")
              }
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="detail">Detail Pelanggaran</option>
              <option value="kelas">Per Kelas</option>
              <option value="jenis">Per Jenis Pelanggaran</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Filter Kelas
            </label>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">Semua Kelas</option>
              {state.dataKelas.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Filter Siswa (NIS / Nama)
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Cari siswa..."
              />
            </div>
            <select
              value={filterSiswa}
              onChange={(e) => setFilterSiswa(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 mt-2"
            >
              <option value="">Semua Siswa</option>
              {filteredSiswa.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} - {s.nis}
                </option>
              ))}
            </select>
            {searchQuery && filteredSiswa.length === 0 && (
              <p className="text-xs text-slate-500 mt-1">
                Siswa tidak ditemukan
              </p>
            )}
          </div>
          <div className="flex items-end">
            <button
              onClick={handlePrint}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 justify-center transition-transform hover:scale-[1.02]"
            >
              <Printer className="w-5 h-5" />
              Cetak Laporan
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h3 className="font-bold text-slate-800">{title}</h3>
        </div>

        {jenisLaporan === "detail" ? (
          filtered.length === 0 ? (
            <p className="text-slate-400 text-center py-12">
              Tidak ada data untuk ditampilkan
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table tabIndex={-1} className="w-full focus:outline-none">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      No
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Nama Siswa
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Kelas
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Pelanggaran
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Poin
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Keterangan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.slice(start, end).map((p, i) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td
                        data-label="No"
                        className="px-6 py-4 text-sm text-slate-600"
                      >
                        {start + i + 1}
                      </td>
                      <td
                        data-label="Tanggal"
                        className="px-6 py-4 text-sm text-slate-600"
                      >
                        {p.tanggal}
                      </td>
                      <td
                        data-label="Siswa"
                        className="px-6 py-4 font-medium text-slate-800"
                      >
                        {p.siswa_nama}
                      </td>
                      <td
                        data-label="Kelas"
                        className="px-6 py-4 text-slate-600"
                      >
                        {getKelasNama(p.kelas_id, p.kelas_nama)}
                      </td>
                      <td data-label="Pelanggaran" className="px-6 py-4">
                        <p className="font-medium text-slate-800">
                          {p.pelanggaran_nama}
                        </p>
                        {p.keterangan && (
                          <p className="text-sm text-slate-500">
                            {p.keterangan}
                          </p>
                        )}
                      </td>
                      <td data-label="Poin" className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-bold">
                          +{p.poin} Poin
                        </span>
                      </td>
                      <td
                        data-label="Keterangan"
                        className="px-6 py-4 text-sm text-slate-600"
                      >
                        {p.keterangan || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50">
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-4 text-right font-semibold text-slate-800"
                    >
                      TOTAL
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                        {totalPoin} Poin
                      </span>
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )
        ) : filtered.length === 0 ? (
          <p className="text-slate-400 text-center py-12">
            Tidak ada data untuk ditampilkan
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table tabIndex={-1} className="w-full focus:outline-none">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {jenisLaporan === "kelas" ? "Kelas" : "Jenis Pelanggaran"}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {jenisLaporan === "kelas"
                      ? "Jumlah Pelanggaran"
                      : "Jumlah Kasus"}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Poin
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.slice(start, end).map(([key, d], i) => (
                  <tr key={key} className="hover:bg-slate-50">
                    <td
                      data-label="No"
                      className="px-6 py-4 text-sm text-slate-600"
                    >
                      {start + i + 1}
                    </td>
                    <td
                      data-label="Grup"
                      className="px-6 py-4 font-medium text-slate-800"
                    >
                      {key}
                    </td>
                    <td
                      data-label="Jumlah"
                      className="px-6 py-4 text-slate-600"
                    >
                      {d.count}
                    </td>
                    <td data-label="Poin" className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-sm font-bold">
                        {d.poin} Poin
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50">
                <tr>
                  <td
                    colSpan={2}
                    className="px-6 py-4 text-right font-semibold text-slate-800"
                  >
                    TOTAL
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800">
                    {totalCount}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                      {totalPoin} Poin
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {controls}
      </div>
    </div>
  );
}
