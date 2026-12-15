import { preview, request } from "./preview";
import type { Kelas, Siswa, JenisPelanggaran, Pelanggaran } from "@/types";
type Tables = {
  kelas: Kelas[];
  siswa: Omit<Siswa, "kelas_nama">[];
  jenis_pelanggaran: JenisPelanggaran[];
  pelanggaran: Omit<
    Pelanggaran,
    "siswa_nama" | "kelas_nama" | "kelas_id" | "pelanggaran_nama"
  >[];
};
async function readTables(): Promise<Tables> {
  if (preview) {
    const [kelas, siswa, jenis_pelanggaran, pelanggaran] = await Promise.all(
      ["kelas", "siswa", "jenis-pelanggaran", "pelanggaran"].map(async (name) =>
        (await request("/api/" + name)).json(),
      ),
    );
    return { kelas, siswa, jenis_pelanggaran, pelanggaran };
  }
  const tables: Tables = {
    kelas: [],
    siswa: [],
    jenis_pelanggaran: [],
    pelanggaran: [],
  };
  let pending = new URLSearchParams();
  do {
    const res = await fetch(
      "/api/ringkasan" + (pending.size ? "?" + pending : ""),
      { cache: "no-store" },
    );
    if (!res.ok) throw new Error("Data gagal dimuat");
    const batch = await res.json();
    const next = new URLSearchParams();
    for (const key of Object.keys(tables) as (keyof Tables)[]) {
      if (pending.size && !pending.has(key)) continue;
      const { rows, next: offset } = batch[key];
      for (const row of rows) tables[key].push(row);
      if (offset !== null) {
        if (!rows.length || offset !== tables[key].length)
          throw new Error("Data tidak lengkap");
        next.set(key, String(offset));
      }
    }
    pending = next;
  } while (pending.size);
  return tables;
}
async function load() {
  const {
    kelas,
    siswa,
    jenis_pelanggaran: jenis,
    pelanggaran,
  } = await readTables();
  const classes = new Map(kelas.map((k) => [k.id, k.nama]));
  const types = new Map(jenis.map((j) => [j.id, j.nama]));
  const dataSiswa = siswa.map((s) => ({
    ...s,
    kelas_nama: classes.get(s.kelas_id) ?? "",
  }));
  const students = new Map(dataSiswa.map((s) => [s.id, s]));
  const dataPelanggaran = pelanggaran.map((p) => {
    const student = students.get(p.siswa_id);
    return {
      ...p,
      status: p.status || "Diproses",
      kelas_id: student?.kelas_id ?? "",
      kelas_nama: student?.kelas_nama ?? "",
      siswa_nama: student?.nama ?? "",
      pelanggaran_nama: types.get(p.pelanggaran_id) ?? "",
    };
  });
  return { dataKelas: kelas, dataJenis: jenis, dataSiswa, dataPelanggaran };
}
// Share concurrent requests only, never retain records between sessions.
let pending: ReturnType<typeof load> | undefined;
export function loadData() {
  return (pending ??= load().finally(() => {
    pending = undefined;
  }));
}
