export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function generateId(prefix: string): string {
  return prefix + Date.now() + Math.random().toString(36).substr(2, 5);
}

export function getTodayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export function getLocaleDateString(): string {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
