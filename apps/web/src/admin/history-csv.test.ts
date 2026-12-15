import { describe, expect, it } from "vitest";
import { buildHistoryCsv, csvCell } from "./history-csv";

describe("csvCell", () => {
  it("neutraliza fórmulas peligrosas al inicio de celdas de texto (=, +, -, @, \\t, \\r)", () => {
    expect(csvCell("=SUM(A1:A2)")).toBe(`"'=SUM(A1:A2)"`);
    expect(csvCell("+cmd|' /C calc'!A0")).toBe(`"'+cmd|' /C calc'!A0"`);
    expect(csvCell("-2+3")).toBe(`"'-2+3"`);
    expect(csvCell("@SUM(1+1)")).toBe(`"'@SUM(1+1)"`);
    expect(csvCell("\t1+1")).toBe(`"'\t1+1"`);
    expect(csvCell("\r1+1")).toBe(`"'\r1+1"`);
    expect(csvCell(" \uFEFF=1+1")).toBe(`"' \uFEFF=1+1"`);
  });

  it("preserva números, nulos y escapa comillas dobles sin alterar texto seguro", () => {
    expect(csvCell(24990)).toBe('"24990"');
    expect(csvCell(-100)).toBe('"-100"');
    expect(csvCell(null)).toBe('""');
    expect(csvCell('Polera "Dharma"')).toBe('"Polera ""Dharma"""');
    expect(csvCell("Cliente demo 1")).toBe('"Cliente demo 1"');
  });
});

describe("buildHistoryCsv", () => {
  it("genera filas separadas por punto y coma y CRLF con celdas protegidas", () => {
    const csv = buildHistoryCsv(
      ["Pedido", "Cliente", "Total"],
      [["DH-0001", "=IMPORTXML()", 19990]]
    );
    expect(csv).toBe('"Pedido";"Cliente";"Total"\r\n"DH-0001";"\'=IMPORTXML()";"19990"');
  });
});
