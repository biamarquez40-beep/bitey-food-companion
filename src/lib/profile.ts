// Pure helpers for the Profile screen.

export function initials(name: string | null | undefined, email?: string | null) {
  const src = name?.trim() || email?.split("@")[0] || "";
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "B";
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}

/** Short summary of a list of option values, e.g. "Vegan, Halal +1". */
export function listSummary(values: string[], labels: { value: string; label: string }[], empty: string, max = 2) {
  if (values.length === 0) return empty;
  const names = values.map((v) => labels.find((l) => l.value === v)?.label ?? v);
  const shown = names.slice(0, max).join(", ");
  return names.length > max ? `${shown} +${names.length - max}` : shown;
}

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(rows: Record<string, unknown>[], columns: string[]) {
  return [columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\n");
}
