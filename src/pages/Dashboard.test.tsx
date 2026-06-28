import { beforeEach, describe, expect, it } from "vitest";
import { Dashboard } from "./Dashboard";
import { emptyStore, renderApp, resetStore } from "../test/render";

beforeEach(() => {
  resetStore();
});

describe("Dashboard", () => {
  it("shows the active project count and outstanding total", () => {
    const { getByText } = renderApp(<Dashboard />);
    expect(getByText("Desk")).toBeInTheDocument();
    expect(getByText("Active projects")).toBeInTheDocument();
    // 4 active in the seed
    expect(getByText("4")).toBeInTheDocument();
    expect(getByText("Waiting on payment")).toBeInTheDocument();
  });

  it("lists pinned clients", () => {
    const { getByText } = renderApp(<Dashboard />);
    expect(getByText("Mira Holst")).toBeInTheDocument();
    expect(getByText("Elena Varga")).toBeInTheDocument();
  });

  it("handles an empty workspace", () => {
    emptyStore();
    const { getByText } = renderApp(<Dashboard />);
    expect(getByText("Nothing active right now.")).toBeInTheDocument();
    expect(getByText("Nothing outstanding.")).toBeInTheDocument();
  });
});
