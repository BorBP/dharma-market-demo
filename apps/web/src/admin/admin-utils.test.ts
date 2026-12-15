import { afterEach, describe, expect, it } from "vitest";
import {
  createFallbackId,
  parseCLP,
  readAdminSession,
  readThreshold,
  saveThreshold,
  writeAdminSession
} from "./admin-utils";

const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, "crypto");

function restoreGlobal(name: "localStorage" | "sessionStorage" | "crypto", descriptor?: PropertyDescriptor) {
  if (descriptor) {
    Object.defineProperty(globalThis, name, descriptor);
  } else {
    Reflect.deleteProperty(globalThis, name);
  }
}

afterEach(() => {
  restoreGlobal("localStorage", originalLocalStorage);
  restoreGlobal("sessionStorage", originalSessionStorage);
  restoreGlobal("crypto", originalCrypto);
});

describe("parseCLP", () => {
  it("convierte montos en pesos chilenos válidos y rechaza formatos inválidos", () => {
    expect(parseCLP("24990")).toBe(24990);
    expect(parseCLP("$ 24.990")).toBe(24990);
    expect(parseCLP("1.250.000")).toBe(1250000);
    expect(Number.isNaN(parseCLP(""))).toBe(true);
    expect(Number.isNaN(parseCLP("12.34"))).toBe(true);
    expect(Number.isNaN(parseCLP("-1000"))).toBe(true);
    expect(Number.isNaN(parseCLP("abc"))).toBe(true);
  });
});

describe("respaldo seguro de Web Storage", () => {
  it("devuelve valores seguros y evita lanzar errores cuando localStorage o sessionStorage fallan", () => {
    for (const key of ["localStorage", "sessionStorage"] as const) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        get() {
          throw new Error("SecurityError: storage blocked");
        }
      });
    }

    expect(readThreshold()).toBe(3);
    expect(() => saveThreshold(5)).not.toThrow();
    expect(readAdminSession()).toBe(false);
    expect(() => writeAdminSession(true)).not.toThrow();
    expect(() => writeAdminSession(false)).not.toThrow();
  });

  it("lee y guarda umbral y sesión cuando Web Storage está disponible", () => {
    const localData = new Map<string, string>();
    const sessionData = new Map<string, string>();
    const mockStorage = (map: Map<string, string>) => ({
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => {
        map.set(key, value);
      },
      removeItem: (key: string) => {
        map.delete(key);
      }
    });

    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: mockStorage(localData) });
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: mockStorage(sessionData) });

    saveThreshold(7);
    expect(readThreshold()).toBe(7);

    localData.set("dharma:admin:low-stock", "-2");
    expect(readThreshold()).toBe(3);

    expect(readAdminSession()).toBe(false);
    writeAdminSession(true);
    expect(readAdminSession()).toBe(true);
    writeAdminSession(false);
    expect(readAdminSession()).toBe(false);
  });
});

describe("createFallbackId", () => {
  it("genera un identificador no vacío incluso sin crypto.randomUUID", () => {
    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: {}
    });

    const first = createFallbackId();
    const second = createFallbackId();
    expect(first.length).toBeGreaterThan(6);
    expect(first).not.toBe(second);
  });
});
