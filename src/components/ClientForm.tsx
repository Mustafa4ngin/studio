import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { Client } from "../types";
import { clientSchema, type ClientFormValues } from "../schemas";
import { ConfirmBar } from "./Modal";
import { Field, Input, Select } from "./ui";

export function ClientForm({
  initial,
  onCancel,
  onSubmit,
}: {
  initial?: Client;
  onCancel: () => void;
  onSubmit: (values: ClientFormValues) => void;
}) {
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: initial?.name ?? "",
      company: initial?.company ?? "",
      email: initial?.email ?? "",
      status: initial?.status ?? "active",
      rate: initial?.rate ?? undefined,
    },
  });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => {
        const rate = values.rate;
        onSubmit({
          ...values,
          rate: typeof rate === "number" && Number.isFinite(rate) ? rate : null,
        });
      })}
      className="space-y-3"
    >
      <Field label="Name" error={form.formState.errors.name?.message}>
        <Input autoFocus {...form.register("name")} />
      </Field>
      <Field label="Company" error={form.formState.errors.company?.message}>
        <Input placeholder="optional" {...form.register("company")} />
      </Field>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" {...form.register("email")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Status">
          <Select {...form.register("status")}>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>
        <Field label="Day rate" error={form.formState.errors.rate?.message}>
          <Input
            type="number"
            min={0}
            step="1"
            placeholder="—"
            {...form.register("rate", { valueAsNumber: true })}
          />
        </Field>
      </div>
      <ConfirmBar onCancel={onCancel} confirmLabel={initial ? "Save" : "Add client"} />
    </form>
  );
}
