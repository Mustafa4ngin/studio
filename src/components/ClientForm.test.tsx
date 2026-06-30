import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render } from "@testing-library/react";
import { ClientForm } from "./ClientForm";

describe("ClientForm", () => {
  it("blocks submit without a name or email", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { getByText, findByText } = render(
      <ClientForm onCancel={() => {}} onSubmit={onSubmit} />,
    );
    await user.click(getByText("Add client"));
    expect(await findByText("Name is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects a bad email", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { getByLabelText, getByText, findByText } = render(
      <ClientForm onCancel={() => {}} onSubmit={onSubmit} />,
    );
    await user.type(getByLabelText("Name"), "Ivo");
    await user.type(getByLabelText("Email"), "not-an-email");
    await user.click(getByText("Add client"));
    expect(await findByText("That email looks off")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a valid client", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { getByLabelText, getByText } = render(
      <ClientForm onCancel={() => {}} onSubmit={onSubmit} />,
    );
    await user.type(getByLabelText("Name"), "Ivo Kranj");
    await user.type(getByLabelText("Company"), "Kranj");
    await user.type(getByLabelText("Email"), "ivo@kranj.si");
    await user.click(getByText("Add client"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].email).toBe("ivo@kranj.si");
  });
});
