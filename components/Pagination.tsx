import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
const size = 25;
export function usePagination(total: number, filter: string) {
  const [position, setPosition] = useState({ filter, page: 0 });
  const page =
    position.filter === filter
      ? Math.min(position.page, Math.max(0, Math.ceil(total / size) - 1))
      : 0;
  if (position.filter !== filter || position.page !== page)
    setPosition({ filter, page });
  const start = page * size;
  const end = Math.min(total, start + size);
  function move(button: HTMLButtonElement, delta: number) {
    setPosition({ filter, page: page + delta });
    const panel = button.closest(".overflow-hidden");
    panel?.scrollIntoView({ block: "start" });
    panel?.querySelector("table")?.focus({ preventScroll: true });
  }
  const controls =
    total > size ? (
      <div className="flex items-center justify-between px-4 py-3 border-t gap-2 text-sm text-slate-600">
        <span aria-live="polite">
          {start + 1}–{end} dari {total}
        </span>
        <div className="flex gap-2">
          {[-1, 1].map((delta) => (
            <button
              key={delta}
              type="button"
              aria-label={delta === 1 ? "Berikutnya" : "Sebelumnya"}
              disabled={delta === 1 ? end === total : start === 0}
              onClick={(e) => move(e.currentTarget, delta)}
              className="grid place-items-center h-11 w-11 rounded-lg border text-teal-700 hover:bg-teal-50 disabled:opacity-40 disabled:cursor-default"
            >
              {delta === 1 ? (
                <ChevronRight size={18} />
              ) : (
                <ChevronLeft size={18} />
              )}
            </button>
          ))}
        </div>
      </div>
    ) : null;
  return { start, end, controls };
}
