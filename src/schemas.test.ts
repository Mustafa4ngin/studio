import { describe, expect, it } from "vitest";
import { clientSchema, invoiceSchema, projectSchema } from "./schemas";

describe("schemas", () => {
  it("accepts a normal client", () => {
    const parsed = clientSchema.parse({
      name: "Mira",
      company: "Strand",
      email: "mira@strandco.se",
      status: "active",
      rate: 95,
    });
    expect(parsed.name).toBe("Mira");
  });

  it("rejects a project without a client", () => {
    const result = projectSchema.safeParse({
      clientId: "",
      name: "Thing",
      summary: "",
      status: "active",
      dueDate: "",
    });
    expect(result.success).toBe(false);
  });

  it("needs at least one invoice line", () => {
    const result = invoiceSchema.safeParse({
      clientId: "c-mira",
      projectId: "",
      status: "draft",
      issuedOn: "2026-06-01",
      dueOn: "2026-06-14",
      notes: "",
      items: [],
    });
    expect(result.success).toBe(false);
  });
});
