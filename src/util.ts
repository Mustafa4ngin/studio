import { format, parseISO } from "date-fns";
import type { Client, Invoice, LineItem } from "./types";

export function uid() {
  return crypto.randomUUID();
}

export function nowIso() {
  return new Date().toISOString();
}

export function money(value: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function lineTotal(item: LineItem) {
  return round2(item.qty * item.rate);
}

export function invoiceTotal(invoice: Pick<Invoice, "items">) {
  return round2(invoice.items.reduce((sum, item) => sum + lineTotal(item), 0));
}

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function prettyDate(value: string | null, fallback = "—") {
  if (!value) return fallback;
  try {
    return format(parseISO(value), "d MMM yyyy");
  } catch {
    return fallback;
  }
}

export function prettyDateTime(value: string) {
  try {
    return format(parseISO(value), "d MMM yyyy, HH:mm");
  } catch {
    return value;
  }
}

export function matchText(haystack: string, q: string) {
  return haystack.toLowerCase().includes(q.trim().toLowerCase());
}

export function matchClient(client: Client, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return [client.name, client.company, client.email].some((v) =>
    v.toLowerCase().includes(needle),
  );
}

export function nextInvoiceNumber(existing: { number: string }[], when = new Date()) {
  const prefix = `INV-${String(when.getFullYear()).slice(2)}`;
  let max = 0;
  for (const row of existing) {
    if (!row.number.startsWith(prefix)) continue;
    const n = Number.parseInt(row.number.slice(prefix.length), 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export function dueInDays(dueOn: string) {
  const due = parseISO(dueOn);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
