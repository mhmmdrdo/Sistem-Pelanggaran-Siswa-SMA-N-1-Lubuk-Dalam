"use client";
import { periods, classRange, type Period } from "@/lib/chartPeriod";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import {
  School,
  Users,
  Tags,
  TriangleAlert,
  Plus,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Pelanggaran } from "@/types";
const colors = ["#0ba995", "#5388ee", "#ffb346", "#9a78ec", "#f17d81"];
function counts(rows: Pelanggaran[], field: "kelas_nama" | "pelanggaran_nama") {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const name = row[field] || "Tanpa nama";
    map.set(name, (map.get(name) || 0) + 1);
  });
  return [...map].sort((a, b) => b[1] - a[1]);
}
export default function BerandaPage({
  onView,
  loading,
}: {
  onView: (add: boolean) => void;
  loading: boolean;
}) {
  const {
    state: { dataKelas, dataSiswa, dataJenis, dataPelanggaran: rows },
  } = useApp();
  const [period, setPeriod] = useState<Period>("all");
  const [offset, setOffset] = useState(0);
  const range = useMemo(() => classRange(period, offset), [period, offset]);
  const classCounts = useMemo(() => {
    const filtered = range
      ? rows.filter((p) => {
          const date = p.tanggal.slice(0, 10);
          return date >= range.from && date <= range.to;
        })
      : rows;
    return counts(filtered, "kelas_nama");
  }, [range, rows]);
  const classes = classCounts
    .slice(0, 9)
    .sort(([a], [b]) => a.localeCompare(b, "id", { numeric: true }));
  const step = Math.max(
    1,
    Math.ceil(Math.max(0, ...classes.map((c) => c[1])) / 4),
  );
  const types = useMemo(() => {
    const types = counts(rows, "pelanggaran_nama");
    if (types.length > 5)
      types.push([
        "Lainnya",
        types.splice(4).reduce((sum, t) => sum + t[1], 0),
      ]);
    return types;
  }, [rows]);
  const recent = useMemo(
    () =>
      [...rows]
        .sort(
          (a, b) =>
            b.tanggal.localeCompare(a.tanggal) ||
            b.created_at.localeCompare(a.created_at),
        )
        .slice(0, 5),
    [rows],
  );
  const stats = [
    ["Total Kelas", dataKelas.length, School],
    ["Total Siswa", dataSiswa.length, Users],
    ["Jenis Pelanggaran", dataJenis.length, Tags],
    ["Total Pelanggaran", rows.length, TriangleAlert],
  ] as const;
  return (
    <div className="dashboard">
      <div className="intro">
        <div>
          <h1>Beranda</h1>
          <p>Ringkasan data pelanggaran siswa</p>
        </div>
        <button className="record" onClick={() => onView(true)}>
          <Plus size={19} />
          Catat Pelanggaran
        </button>
      </div>
      <div className="stats">
        {stats.map(([label, value, Icon], i) => (
          <section key={label} className="panel">
            <i className={"tone" + i}>
              <Icon size={24} />
            </i>
            <div>
              {label}
              <strong>{loading ? "–" : value.toLocaleString("id-ID")}</strong>
            </div>
          </section>
        ))}
      </div>
      <div className="charts">
        <section className="panel">
          <div className="panelTitle">
            <h2>
              {classCounts.length > 9
                ? "9 Kelas Teratas"
                : "Pelanggaran per Kelas"}
            </h2>
            <label className="period">
              <select
                aria-label="Periode grafik kelas"
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value as Period);
                  setOffset(0);
                }}
              >
                {Object.entries(periods).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
          {range && !period.startsWith("last") && (
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 mb-3">
              <button
                className="p-3 rounded-lg hover:bg-teal-50"
                aria-label="Periode sebelumnya"
                onClick={() => setOffset((o) => o - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              <span aria-live="polite" className="text-center">
                {range.label}
              </span>
              <button
                className="p-3 rounded-lg hover:bg-teal-50 disabled:opacity-30 disabled:cursor-default"
                aria-label="Periode berikutnya"
                disabled={offset === 0}
                onClick={() => setOffset((o) => o + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
          {classes.length ? (
            <div className="plot">
              {[4, 3, 2, 1, 0].map((n) => (
                <div key={n} className="line" style={{ bottom: n * 25 + "%" }}>
                  <span>{n * step}</span>
                </div>
              ))}
              {classes.map(([name, n]) => (
                <div key={name} className="column" title={name + " · " + n}>
                  <div style={{ height: (n / (step * 4)) * 100 + "%" }}>
                    <b>{n}</b>
                  </div>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty loading={loading} />
          )}
        </section>
        <section className="panel">
          <div className="panelTitle">
            <h2>Pelanggaran per Jenis</h2>
          </div>
          {types.length ? (
            <div className="breakdown">
              <div className="donut">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  {types.map(([name, n], i) => {
                    const start =
                      (types.slice(0, i).reduce((a, b) => a + b[1], 0) /
                        rows.length) *
                      100;
                    const size = (n / rows.length) * 100;
                    const gap =
                      types.length === 1 ? 0 : Math.min(size / 4, 0.6);
                    return (
                      <circle
                        key={name}
                        cx="50"
                        cy="50"
                        r="42"
                        pathLength="100"
                        fill="none"
                        strokeWidth="14"
                        stroke={colors[i]}
                        strokeDasharray={`${size - gap} 100`}
                        strokeDashoffset={-start}
                        transform="rotate(-90 50 50)"
                      />
                    );
                  })}
                </svg>
                <div>
                  <strong>{rows.length}</strong>Total
                </div>
              </div>
              <ul>
                {types.map(([name, n], i) => (
                  <li key={name}>
                    <em style={{ background: colors[i] }} />
                    <span>{name}</span>
                    <b>{n}</b>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Empty loading={loading} />
          )}
        </section>
      </div>
      <section className="panel recent">
        <div className="panelTitle">
          <h2>Pelanggaran Terbaru</h2>
          <button onClick={() => onView(false)}>
            Lihat semua <ArrowRight size={16} />
          </button>
        </div>
        {recent.length ? (
          <table>
            <thead>
              <tr>
                {[
                  "Nama Siswa",
                  "Kelas",
                  "Jenis Pelanggaran",
                  "Tanggal",
                  "Poin",
                  "Status",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <div>
                      <i className={"tone" + i}>
                        {p.siswa_nama
                          ?.split(" ")
                          .slice(0, 2)
                          .map((s) => s[0])
                          .join("")}
                      </i>
                      {p.siswa_nama}
                    </div>
                  </td>
                  <td>{p.kelas_nama}</td>
                  <td>{p.pelanggaran_nama}</td>
                  <td>{formatDate(p.tanggal)}</td>
                  <td>+{p.poin}</td>
                  <td>
                    <span className={p.status === "Selesai" ? "done" : ""}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty loading={loading} />
        )}
      </section>
    </div>
  );
}
function Empty({ loading }: { loading: boolean }) {
  return (
    <p className="text-center py-12 text-slate-500">
      {loading ? "Memuat data…" : "Belum ada data pelanggaran"}
    </p>
  );
}
