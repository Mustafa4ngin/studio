import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render } from "@testing-library/react";
import { InvoicePage } from "./InvoicePage";
import { ThemeProvider } from "../theme";
import { resetStore } from "../test/render";

beforeEach(() => {
  resetStore();
});

describe("Invoice page", () => {
  it("renders the sheet with line items", () => {
    const { getByText, getAllByText } = render(
      <ThemeProvider>
        <MemoryRouter initialEntries={["/invoices/i-2603"]}>
          <Routes>
            <Route path="/invoices/:id" element={<InvoicePage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(getAllByText("INV-2603").length).toBeGreaterThan(0);
    expect(getByText("Microsite — design + build")).toBeInTheDocument();
    expect(getAllByText("Brightline Media").length).toBeGreaterThan(0);
  });

  it("shows a missing state for unknown ids", () => {
    const { getByText } = render(
      <ThemeProvider>
        <MemoryRouter initialEntries={["/invoices/nope"]}>
          <Routes>
            <Route path="/invoices/:id" element={<InvoicePage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );
    expect(getByText("Can't find that invoice")).toBeInTheDocument();
  });
});
