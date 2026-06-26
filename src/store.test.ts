import { beforeEach, describe, expect, it } from "vitest";
import { useStudio } from "./store";
import { emptyStore, resetStore } from "./test/render";
import { invoiceTotal } from "./util";

beforeEach(() => {
  resetStore();
});

describe("studio store", () => {
  it("starts with the usual clients", () => {
    expect(useStudio.getState().clients.length).toBeGreaterThan(3);
    expect(useStudio.getState().clients.some((c) => c.name === "Mira Holst")).toBe(true);
  });

  it("adds a client and writes an activity row", () => {
    const id = useStudio.getState().addClient({
      name: "Ivo Kranj",
      company: "",
      email: "ivo@kranj.si",
      status: "active",
      rate: 70,
    });
    const state = useStudio.getState();
    expect(state.clients[0].id).toBe(id);
    expect(state.activity[0].text).toMatch(/Ivo Kranj/);
  });

  it("pins and unpins", () => {
    const mira = useStudio.getState().clients.find((c) => c.id === "c-mira")!;
    expect(mira.pinned).toBe(true);
    useStudio.getState().togglePin("c-mira");
    expect(useStudio.getState().clients.find((c) => c.id === "c-mira")?.pinned).toBe(false);
  });

  it("creates an invoice with the next number", () => {
    const id = useStudio.getState().addInvoice({
      clientId: "c-mira",
      projectId: "p-strand-brand",
      status: "draft",
      issuedOn: "2026-06-10",
      dueOn: "2026-06-24",
      notes: "",
      items: [{ id: "x", description: "Extra pass", qty: 2, rate: 150 }],
    });
    const inv = useStudio.getState().invoices.find((i) => i.id === id)!;
    expect(inv.number).toBe("INV-26009");
    expect(invoiceTotal(inv)).toBe(300);
  });

  it("marks an invoice paid and logs it", () => {
    useStudio.getState().setInvoiceStatus("i-2603", "paid");
    expect(useStudio.getState().invoices.find((i) => i.id === "i-2603")?.status).toBe("paid");
    expect(useStudio.getState().activity[0].text).toMatch(/INV-2603 marked paid/);
  });

  it("removing a client takes their projects and invoices", () => {
    useStudio.getState().removeClient("c-mira");
    const s = useStudio.getState();
    expect(s.clients.find((c) => c.id === "c-mira")).toBeUndefined();
    expect(s.projects.some((p) => p.clientId === "c-mira")).toBe(false);
    expect(s.invoices.some((i) => i.clientId === "c-mira")).toBe(false);
  });

  it("resetWorkspace wipes everything", () => {
    emptyStore();
    expect(useStudio.getState().clients).toHaveLength(0);
    expect(useStudio.getState().invoices).toHaveLength(0);
  });
});
