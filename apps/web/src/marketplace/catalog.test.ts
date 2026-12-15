import { filterCatalog, products as seedProducts } from "@dharma/core";
import type { Product } from "@dharma/core";
import { afterEach, describe, expect, it } from "vitest";
import {
  catalogColors,
  clearFilterParams,
  filterChips,
  productPath,
  readFilters,
  readRecentProducts,
  recentProducts,
  relatedProducts,
  rememberProduct,
  updateFilterParams
} from "./catalog";

const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

afterEach(() => {
  if (originalLocalStorage) {
    Object.defineProperty(globalThis, "localStorage", originalLocalStorage);
  } else {
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});

describe("parámetros y filtros de catálogo", () => {
  it("parsea parámetros válidos de URL e ignora valores inválidos", () => {
    const params = new URLSearchParams(
      "q=%20polera%20&actividad=running&tipo=polera&talla=M&color=black&min=10000&max=30000&stock=1&etiqueta=nuevo&orden=price-asc"
    );
    expect(readFilters(params)).toEqual({
      query: "polera",
      activity: "running",
      type: "polera",
      size: "M",
      colorId: "black",
      minPrice: 10000,
      maxPrice: 30000,
      inStockOnly: true,
      label: "nuevo",
      sort: "price-asc"
    });

    const invalid = new URLSearchParams(
      "q=%20%20&actividad=yoga&tipo=zapatilla&talla=XXS&min=-10&max=abc&stock=0&etiqueta=ninguno&orden=random"
    );
    expect(readFilters(invalid)).toEqual({
      query: undefined,
      activity: undefined,
      type: undefined,
      size: undefined,
      colorId: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      inStockOnly: undefined,
      label: undefined,
      sort: undefined
    });
  });

  it("actualiza y limpia parámetros sin borrar parámetros ajenos a filtros", () => {
    const base = new URLSearchParams("utm=demo&actividad=gym&orden=price-desc");
    const updated = updateFilterParams(base, { inStockOnly: true, sort: "relevance", activity: undefined });
    expect(updated.get("utm")).toBe("demo");
    expect(updated.get("stock")).toBe("1");
    expect(updated.has("orden")).toBe(false);
    expect(updated.has("actividad")).toBe(false);

    const cleared = clearFilterParams(updated);
    expect(cleared.toString()).toBe("utm=demo");
  });

  it("genera chips legibles e integra los filtros parseados con filterCatalog", () => {
    const filters = readFilters(new URLSearchParams("actividad=gym&color=black&min=1000&stock=1"));
    const colors = catalogColors(seedProducts);
    expect(filterChips(filters, colors)).toEqual([
      { key: "activity", value: "Gimnasio" },
      { key: "colorId", value: colors.find((c) => c.id === "black")?.name ?? "black" },
      { key: "minPrice", value: "Desde $1.000" },
      { key: "inStockOnly", value: "Con stock" }
    ]);

    const filtered = filterCatalog(seedProducts, filters);
    expect(filtered.length).toBeGreaterThan(0);
    for (const product of filtered) {
      expect(product.active).toBe(true);
      expect(product.activities).toContain("gym");
      expect(product.price).toBeGreaterThanOrEqual(1000);
      expect(product.variants.some((v) => v.colorId === "black" && v.stock > 0)).toBe(true);
    }
  });
});

describe("productos relacionados y recientes", () => {
  const base = seedProducts[0]!;
  const current: Product = {
    ...base,
    id: "curr",
    slug: "polera actual",
    type: "polera",
    activities: ["gym", "running"],
    popularBase: 50
  };
  const sameTypeAndActivity: Product = {
    ...base,
    id: "r1",
    type: "polera",
    activities: ["gym"],
    popularBase: 10
  };
  const sameTypeOnly: Product = {
    ...base,
    id: "r2",
    type: "polera",
    activities: ["urban"],
    popularBase: 90
  };
  const sameActivityOnly: Product = {
    ...base,
    id: "r3",
    type: "short",
    activities: ["running"],
    popularBase: 80
  };
  const unrelated: Product = {
    ...base,
    id: "r4",
    type: "accesorio",
    activities: ["urban"],
    popularBase: 100
  };
  const inactiveMatch: Product = {
    ...sameTypeAndActivity,
    id: "r5",
    active: false
  };

  it("ordena productos relacionados por afinidad y excluye inactivos y no relacionados", () => {
    const related = relatedProducts(
      [current, sameActivityOnly, sameTypeOnly, sameTypeAndActivity, unrelated, inactiveMatch],
      current
    );
    expect(related.map((p) => p.id)).toEqual(["r1", "r2", "r3"]);
    expect(productPath(current)).toBe("/producto/polera%20actual");
  });

  it("maneja recientes de forma segura si localStorage falla y excluye el producto actual", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("SecurityError: storage blocked");
      }
    });

    expect(readRecentProducts()).toEqual([]);
    const ids = rememberProduct(["r1", "r2"], "r1");
    expect(ids).toEqual(["r1", "r2"]);
    expect(recentProducts([current, sameTypeAndActivity, sameTypeOnly, inactiveMatch], ["r5", "r1", "r2"], "r1").map((p) => p.id))
      .toEqual(["r2"]);
  });
});
