import { beforeEach, describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Clients } from "./Clients";
import { emptyStore, renderApp, resetStore } from "../test/render";

beforeEach(() => {
  resetStore();
});

describe("Clients page", () => {
  it("filters by search", async () => {
    const user = userEvent.setup();
    const { getByPlaceholderText, queryByText, getByText } = renderApp(<Clients />);
    expect(getByText("Mira Holst")).toBeInTheDocument();
    await user.type(getByPlaceholderText("Search name, company, email"), "qantara");
    expect(queryByText("Mira Holst")).not.toBeInTheDocument();
    expect(getByText("Amira El-Sayed")).toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = userEvent.setup();
    const { getByPlaceholderText, getByText } = renderApp(<Clients />);
    await user.type(getByPlaceholderText("Search name, company, email"), "zzzz-nope");
    expect(getByText("Nothing matches")).toBeInTheDocument();
  });

  it("shows the first-run empty state", () => {
    emptyStore();
    const { getByText } = renderApp(<Clients />);
    expect(getByText("No clients yet")).toBeInTheDocument();
    expect(getByText("Add a client")).toBeInTheDocument();
  });

  it("opens the new client form", async () => {
    const user = userEvent.setup();
    const { getAllByText, getByLabelText } = renderApp(<Clients />);
    await user.click(getAllByText("New")[0]);
    expect(getByLabelText("Name")).toBeInTheDocument();
    expect(getByLabelText("Email")).toBeInTheDocument();
  });
});
