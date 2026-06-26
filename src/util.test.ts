import { describe, expect, it } from "vitest";
import {
  invoiceTotal,
  lineTotal,
  matchClient,
  money,
  nextInvoiceNumber,
  prettyDate,
  round2,
} from "./util";

describe("money helpers", () => {
  it("rounds the usual float junk", () => {
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(19.999)).toBe(20);
  });

  it("totals a line and a whole invoice", () => {
    const items = [
      { id: "a", description: "Build", qty: 1, rate: 2400 },
      { id: "b", description: "Edits", qty: 3, rate: 90 },
    ];
    expect(lineTotal(items[1])).toBe(270);
    expect(invoiceTotal({ items })).toBe(2670);
  });

  it("formats usd", () => {
    expect(money(2670)).toBe("$2,670.00");
  });
});

describe("nextInvoiceNumber", () => {
  it("starts a year at 001", () => {
    expect(nextInvoiceNumber([], new Date("2026-05-02"))).toBe("INV-26001");
  });

  it("bumps the highest number for that year", () => {
    const n = nextInvoiceNumber(
      [{ number: "INV-26001" }, { number: "INV-26007" }, { number: "INV-25099" }],
      new Date("2026-07-01"),
    );
    expect(n).toBe("INV-26008");
  });
});

describe("matchClient", () => {
  const mira = {
    id: "1",
    name: "Mira Holst",
    company: "Strand & Co",
    email: "mira@strandco.se",
    status: "active" as const,
    pinned: true,
    rate: 95,
    createdAt: "2025-11-03T09:14:00.000Z",
  };

  it("matches name, company or email", () => {
    expect(matchClient(mira, "strand")).toBe(true);
    expect(matchClient(mira, "HOLST")).toBe(true);
    expect(matchClient(mira, "mira@")).toBe(true);
    expect(matchClient(mira, "qantara")).toBe(false);
  });

  it("empty query matches everyone", () => {
    expect(matchClient(mira, "  ")).toBe(true);
  });
});

describe("prettyDate", () => {
  it("falls back when empty", () => {
    expect(prettyDate(null)).toBe("—");
  });

  it("formats an iso day", () => {
    expect(prettyDate("2026-06-20")).toMatch(/20/);
    expect(prettyDate("2026-06-20")).toMatch(/Jun/);
  });
});
