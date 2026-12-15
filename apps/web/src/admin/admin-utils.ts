import type { Activity, ProductLabel, ProductType, Size } from "@dharma/core";

export const activities: Record<Activity, string> = {
  gym: "Gimnasio",
  outdoor: "Aire libre",
  running: "Running",
  urban: "Urbano"
};

export const productTypes: Record<ProductType, string> = {
  polera: "Polera",
  calza: "Calza",
  short: "Short",
  poleron: "Polerón",
  cortaviento: "Cortaviento",
  chaqueta: "Chaqueta",
  accesorio: "Accesorio"
};

export const productLabels: Record<ProductLabel, string> = {
  ninguno: "Sin etiqueta",
  nuevo: "Nuevo",
  "edicion-limitada": "Edición limitada",
  fundador: "Elegido por el fundador"
};

export const sizes: Size[] = ["XS", "S", "M", "L", "XL", "XXL", "UNICA"];

export const formatSize = (size: Size) => size === "UNICA" ? "Única" : size;

export const formatNumber = new Intl.NumberFormat("es-CL").format;
export const formatDate = new Intl.DateTimeFormat("es-CL", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
}).format;

export function dateInUtc(timestamp: string) {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function searchKey(value: string) {
  return value.trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function parseCLP(value: string) {
  const amount = value.trim().replace(/^\$\s*/, "");
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(amount)) return NaN;
  return Number(amount.replaceAll(".", ""));
}

const thresholdKey = "dharma:admin:low-stock";
const adminRoleKey = "dharma:admin:role";

function getStorage(kind: "localStorage" | "sessionStorage"): Storage | null {
  try {
    // Algunos navegadores lanzan SecurityError incluso al acceder a la propiedad.
    return globalThis[kind] ?? null;
  } catch {
    return null;
  }
}

function readStorage(kind: "localStorage" | "sessionStorage", key: string): string | null {
  try {
    return getStorage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeStorage(kind: "localStorage" | "sessionStorage", key: string, value: string) {
  try {
    getStorage(kind)?.setItem(key, value);
  } catch {
    // Ignora errores de cuota o bloqueo de almacenamiento en modo demo.
  }
}

function removeStorage(kind: "localStorage" | "sessionStorage", key: string) {
  try {
    getStorage(kind)?.removeItem(key);
  } catch {
    // Ignora errores si el navegador restringe Web Storage.
  }
}

export function readThreshold() {
  const saved = readStorage("localStorage", thresholdKey);
  const value = saved === null ? NaN : Number(saved);
  return Number.isSafeInteger(value) && value >= 0 ? value : 3;
}

export function saveThreshold(value: number) {
  writeStorage("localStorage", thresholdKey, String(value));
}

export function readAdminSession(): boolean {
  return readStorage("sessionStorage", adminRoleKey) === "admin";
}

export function writeAdminSession(active: boolean) {
  if (active) writeStorage("sessionStorage", adminRoleKey, "admin");
  else removeStorage("sessionStorage", adminRoleKey);
}

export function createFallbackId(): string {
  // Respaldo para contextos HTTP en red local donde crypto.randomUUID no está disponible.
  return globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
