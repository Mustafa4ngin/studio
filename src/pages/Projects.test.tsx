import { beforeEach, describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Projects } from "./Projects";
import { renderApp, resetStore } from "../test/render";

beforeEach(() => {
  resetStore();
});

describe("Projects page", () => {
  it("filters by client", async () => {
    const user = userEvent.setup();
    const { getByDisplayValue, queryByText, getByText } = renderApp(<Projects />);
    expect(getByText("Strand brand refresh")).toBeInTheDocument();
    expect(getByText("Labs dashboard")).toBeInTheDocument();
    await user.selectOptions(getByDisplayValue("All clients"), "c-nadia");
    expect(queryByText("Strand brand refresh")).not.toBeInTheDocument();
    expect(getByText("Labs dashboard")).toBeInTheDocument();
  });
});
