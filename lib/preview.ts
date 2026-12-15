// No configured project: keep fictional examples in memory for this tab only.
export const preview =
  !process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const day = (ago: number) =>
  new Date(Date.now() - ago * 86400000).toISOString().slice(0, 10);
function examples() {
  const kelas = [
    "X-1",
    "X-2",
    "X-3",
    "XI-1",
    "XI-2",
    "XI-3",
    "XII-1",
    "XII-2",
    "XII-3",
  ].map((nama, i) => ({ nama, id: String(i), created_at: day(90) }));
  const siswa = Array.from({ length: 288 }, (_, i) => ({
    id: String(i),
    nis: String(24001 + i),
    nama:
      [
        "Rizky Pratama",
        "Aulia Putri",
        "Dimas Saputra",
        "Nabila Zahra",
        "Fajar Ramadhan",
      ][i] ||
      [
        "Ardi",
        "Ayu",
        "Bima",
        "Dewi",
        "Eka",
        "Farah",
        "Gilang",
        "Hana",
        "Iqbal",
        "Jihan",
        "Kevin",
        "Laila",
        "Maulana",
        "Nina",
        "Oscar",
        "Putri",
        "Rafi",
        "Sari",
      ][i % 18] +
        " " +
        [
          "Utama",
          "Wijaya",
          "Setiawan",
          "Ramadhani",
          "Kurnia",
          "Pratama",
          "Aditya",
          "Hidayat",
          "Purnama",
          "Lestari",
          "Saputra",
          "Putra",
          "Amalia",
          "Wibowo",
          "Rahman",
          "Ananda",
        ][Math.floor(i / 18)],
    jenis_kelamin: i % 2 ? "P" : "L",
    kelas_id: String((i * 5 + 3) % 9),
    created_at: day(90),
  }));
  const jenis = [
    "Terlambat",
    "Seragam tidak lengkap",
    "Tidak hadir",
    "Tidak mengerjakan tugas",
    "Membolos",
    "Merokok",
    "Berkelahi",
    "Merusak fasilitas",
    "Menyontek",
    "Keluar tanpa izin",
    "Membuang sampah",
    "Membawa ponsel",
  ].map((nama, i) => ({
    id: String(i),
    nama,
    poin: [5, 10, 15, 5, 20, 30, 50, 30, 15, 10, 5, 10][i],
    kategori:
      i >= 5 && i <= 7 ? "Berat" : [2, 4, 8].includes(i) ? "Sedang" : "Ringan",
    created_at: day(90),
  }));
  const groups = [8, 13, 6, 16, 10, 14, 5, 9, 7].flatMap((n, i) =>
    Array(n).fill(i),
  );
  const pelanggaran = groups.map((_, i) => {
    const group = groups[(i * 29 + 28) % groups.length];
    const type =
      i < 5
        ? i
        : [0, 1, 0, 2, 3, 0, 1, 4, 0, 2, 1, 0, 3, 5, 1, 0, 2, 6][i % 18];
    return {
      id: String(i),
      siswa_id: String(
        i < 5 ? i : (((group + 6) * 2) % 9) + 9 * ((i % 31) + 1),
      ),
      pelanggaran_id: String(type),
      tanggal: day(Math.floor(i / 3)),
      created_at: day(Math.floor(i / 3)),
      status: i % 3 === 1 ? "Selesai" : "Diproses",
      poin: jenis[type].poin,
    };
  });
  return {
    "/api/kelas": kelas,
    "/api/siswa": siswa,
    "/api/jenis-pelanggaran": jenis,
    "/api/pelanggaran": pelanggaran,
  };
}
type Row = Record<string, string | number>;
let data: Record<string, Row[]>;
export async function request(path: string, options?: RequestInit) {
  if (!preview) return fetch(path, options);
  data ??= examples();
  const rows = data[path];
  const join = (r: Row) => {
    const s =
      path === "/api/siswa"
        ? r
        : data["/api/siswa"].find((x) => x.id === r.siswa_id);
    const k = data["/api/kelas"].find((x) => x.id === s?.kelas_id);
    const j = data["/api/jenis-pelanggaran"].find(
      (x) => x.id === r.pelanggaran_id,
    );
    return {
      ...r,
      kelas_id: s?.kelas_id,
      kelas_nama: k?.nama,
      siswa_nama: s?.nama,
      pelanggaran_nama: j?.nama,
    };
  };
  if (!options) return Response.json(rows);
  const item = JSON.parse(String(options.body));
  const index = rows.findIndex((r) => r.id === item.id);
  if (options.method === "POST") {
    const added = {
      ...item,
      id: String(Date.now()) + Math.random(),
      created_at: new Date().toISOString(),
    };
    rows.push(added);
    return Response.json(join(added));
  }
  if (index < 0) return Response.json({}, { status: 404 });
  if (options.method === "DELETE") {
    rows.splice(index, 1);
    return Response.json({ success: true });
  }
  return Response.json(join(Object.assign(rows[index], item)));
}
