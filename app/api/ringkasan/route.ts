import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
const fields = {
  kelas: "id,nama,created_at",
  siswa: "id,nis,nama,kelas_id,jenis_kelamin,created_at",
  jenis_pelanggaran: "id,nama,kategori,poin,deskripsi,created_at",
  pelanggaran:
    "id,siswa_id,pelanggaran_id,tanggal,poin,keterangan,pencatat,status,created_at",
};
type Table = keyof typeof fields;
const tables = Object.keys(fields) as Table[];
// Offset requests only continue tables with more rows. Stable ordering breaks ties.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const selected = params.size ? tables.filter((t) => params.has(t)) : tables;
  if (
    !selected.length ||
    selected.some((t) => !/^\d{1,9}$/.test(params.get(t) ?? "0"))
  )
    return Response.json(
      { error: "Offset tidak valid" },
      { status: 400, headers },
    );
  try {
    const result = await Promise.all(
      selected.map(async (table) => {
        const from = Number(params.get(table) ?? 0);
        const violations = table === "pelanggaran";
        const { data, count, error } = await supabase
          .from(table)
          .select(fields[table], { count: "exact" })
          .order(violations ? "tanggal" : "nama", { ascending: !violations })
          .order("id")
          .range(from, from + 999);
        if (error || !data || count === null)
          throw error ?? new Error("Data tidak lengkap");
        const end = from + data.length;
        if (!data.length && end < count) throw new Error("Data tidak lengkap");
        return [table, { rows: data, next: end < count ? end : null }];
      }),
    );
    return Response.json(Object.fromEntries(result), { headers });
  } catch {
    return Response.json(
      { error: "Data gagal dimuat" },
      { status: 500, headers },
    );
  }
}
