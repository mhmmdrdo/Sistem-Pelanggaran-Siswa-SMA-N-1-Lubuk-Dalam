import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Search, X, ChevronRight } from "lucide-react";
import type { Siswa, Kelas } from "@/types";

const normalize = (value: unknown) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const compact = (value: string) => value.replaceAll(" ", "");
const pageSize = 20;

export default function StudentPicker({
  students,
  classes,
  selected,
  onChange,
}: {
  students: Siswa[];
  classes: Kelas[];
  selected?: Siswa;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [kelas, setKelas] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const index = useMemo(() => {
    const names = new Map(classes.map((k) => [k.id, k.nama]));
    return students.map((s) => {
      const name = normalize(s.nama);
      const nis = normalize(s.nis);
      const group = normalize(names.get(s.kelas_id) ?? s.kelas_nama);
      return {
        s,
        name,
        nis,
        group: compact(group),
        fields: [name, nis, ...group.split(" ")],
      };
    });
  }, [students, classes]);
  const classTerms = useMemo(
    () =>
      classes
        .flatMap((k) => {
          const label = normalize(k.nama);
          return [label, compact(label)]
            .filter(Boolean)
            .map((term) => ({ term, group: compact(label) }));
        })
        .sort((a, b) => b.term.length - a.term.length),
    [classes],
  );
  const results = useMemo(() => {
    const text = normalize(query);
    const key = compact(text);
    // Match a complete class token first so "X-1" cannot match "XI-1".
    const padded = " " + text + " ";
    const match = classTerms.find(({ term }) =>
      padded.includes(" " + term + " "),
    );
    const words = (match ? padded.replace(" " + match.term + " ", " ") : text)
      .split(" ")
      .filter(Boolean);
    const exact: Siswa[] = [],
      prefix: Siswa[] = [],
      partial: Siswa[] = [];

    for (const r of index) {
      if (kelas && String(r.s.kelas_id) !== kelas) continue;
      if (match && match.group !== r.group && r.nis !== text && r.name !== text)
        continue;
      if (!text || r.nis === text || r.name === text || r.group === key)
        exact.push(r.s);
      else if (
        words.every(
          (w) =>
            r.fields.some((field) => field.includes(w)) ||
            r.group.startsWith(w),
        )
      ) {
        if (
          r.nis.startsWith(text) ||
          r.name.startsWith(text) ||
          r.group.startsWith(key)
        )
          prefix.push(r.s);
        else partial.push(r.s);
      }
    }
    return exact.concat(prefix, partial);
  }, [index, query, kelas, classTerms]);
  function resetList() {
    setOpen(true);
    setActive(-1);
    setLimit(pageSize);
    if (list.current) list.current.scrollTop = 0;
  }
  function choose(s: Siswa) {
    onChange(s.id);
    setQuery("");
    setKelas("");
    setOpen(false);
    setActive(-1);
  }
  function move(direction: number) {
    setOpen(true);
    const next = Math.max(0, Math.min(results.length - 1, active + direction));
    setActive(next);
    if (next >= limit) setLimit(next + pageSize);
    requestAnimationFrame(() =>
      list.current
        ?.querySelectorAll("[role=option]")
        [next]?.scrollIntoView({ block: "nearest" }),
    );
  }
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-slate-700 mb-2">Siswa</legend>
      {selected ? (
        <div className="flex items-center gap-3 rounded-xl bg-teal-50 border border-teal-200 px-3 py-2">
          <CheckCircle2 size={20} className="text-teal-700 shrink-0" />
          <div className="min-w-0 flex-1 break-words">
            <strong>{selected.nama}</strong>
            <p className="text-xs text-slate-600 mt-1">
              {selected.kelas_nama || "Tanpa kelas"} · NIS {selected.nis}
            </p>
          </div>
          <button
            type="button"
            className="py-3 text-teal-700 font-bold"
            onClick={() => {
              onChange("");
              resetList();
              requestAnimationFrame(() => input.current?.focus());
            }}
          >
            Ganti
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              aria-label="Filter kelas siswa"
              className="w-full sm:w-36 px-3 py-3 rounded-xl border border-slate-300 text-sm"
              value={kelas}
              onChange={(e) => {
                setKelas(e.target.value);
                resetList();
              }}
            >
              <option value="">Semua kelas</option>
              {classes.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
            <div className="relative flex-1 min-w-0">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={18}
              />
              <input
                ref={input}
                role="combobox"
                aria-label="Cari siswa"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls="student-results"
                aria-activedescendant={
                  open && active >= 0 && results[active]
                    ? "student-" + active
                    : undefined
                }
                autoComplete="off"
                placeholder="Nama, kelas, atau NIS"
                value={query}
                className="w-full pl-10 pr-9 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  resetList();
                }}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Escape") {
                    setOpen(false);
                    setActive(-1);
                  }
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    move(e.key === "ArrowDown" ? 1 : -1);
                  }
                  if (
                    e.key === "Enter" &&
                    open &&
                    (active >= 0 || results.length === 1) &&
                    results[active < 0 ? 0 : active]
                  ) {
                    e.preventDefault();
                    choose(results[active < 0 ? 0 : active]);
                  }
                }}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  className="absolute right-0 top-0 bottom-0 px-3 text-slate-500"
                  onClick={() => {
                    setQuery("");
                    resetList();
                    input.current?.focus();
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
          {open && (
            <div className="mt-2 border border-slate-200 rounded-xl overflow-hidden">
              <div
                role="status"
                className="bg-slate-50 text-slate-600 text-xs px-3 py-2"
              >
                {results.length
                  ? results.length + " siswa ditemukan"
                  : "Siswa tidak ditemukan. Coba kata lain atau ubah kelas."}
              </div>
              <div
                ref={list}
                id="student-results"
                role="listbox"
                aria-label="Hasil pencarian siswa"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (
                    el.scrollHeight - el.scrollTop - el.clientHeight < 64 &&
                    results.length > limit
                  )
                    setLimit(limit + pageSize);
                }}
                className="max-h-[min(32dvh,220px)] overflow-y-auto overscroll-contain divide-y divide-slate-100"
              >
                {results.slice(0, limit).map((s, i) => (
                  <button
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={i === active}
                    id={"student-" + i}
                    key={s.id}
                    className={
                      "w-full text-left flex items-center gap-2 py-2 px-3 hover:bg-teal-50 " +
                      (i === active ? "bg-teal-50" : "")
                    }
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(s)}
                  >
                    <div className="flex-1 min-w-0 break-words">
                      <strong>{s.nama}</strong>
                      <p className="mt-1 text-xs text-slate-600">
                        {s.kelas_nama || "Tanpa kelas"} · NIS {s.nis}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-teal-600 shrink-0"
                    />
                  </button>
                ))}
              </div>
              {results.length > limit && (
                <button
                  type="button"
                  className="text-teal-700 text-sm font-semibold border-t py-3 w-full"
                  onClick={() => setLimit(limit + pageSize)}
                >
                  Tampilkan lebih banyak
                </button>
              )}
            </div>
          )}
        </>
      )}
    </fieldset>
  );
}
