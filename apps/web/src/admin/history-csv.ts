export function csvCell(value: string | number | null) {
  const text = String(value ?? "");
  // Neutraliza fórmulas en Excel/Sheets cuando la celda inicia con signos o caracteres de control.
  const protectedText = typeof value === "string" && /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + protectedText.replaceAll('"', '""') + '"';
}

export function buildHistoryCsv(headers: string[], rows: (string | number | null)[][]) {
  return [headers, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");
}

export function downloadHistoryCsv(filename: string, headers: string[], rows: (string | number | null)[][]) {
  const csv = buildHistoryCsv(headers, rows);
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
