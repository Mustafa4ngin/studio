import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { Client, Project } from "../types";
import { projectSchema, type ProjectFormValues } from "../schemas";
import { ConfirmBar } from "./Modal";
import { Field, Input, Select, Textarea } from "./ui";

export function ProjectForm({
  clients,
  initial,
  lockClient,
  onCancel,
  onSubmit,
}: {
  clients: Client[];
  initial?: Project;
  lockClient?: string;
  onCancel: () => void;
  onSubmit: (values: ProjectFormValues) => void;
}) {
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      clientId: initial?.clientId ?? lockClient ?? "",
      name: initial?.name ?? "",
      summary: initial?.summary ?? "",
      status: initial?.status ?? "active",
      dueDate: initial?.dueDate ?? "",
      budget: initial?.budget ?? undefined,
    },
  });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => {
        const budget = values.budget;
        onSubmit({
          ...values,
          budget: typeof budget === "number" && Number.isFinite(budget) ? budget : null,
        });
      })}
      className="space-y-3"
    >
      <Field label="Client" error={form.formState.errors.clientId?.message}>
        <Select disabled={Boolean(lockClient)} {...form.register("clientId")}>
          <option value="">Select…</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.company ? ` · ${c.company}` : ""}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Name" error={form.formState.errors.name?.message}>
        <Input autoFocus {...form.register("name")} />
      </Field>
      <Field label="Summary">
        <Textarea rows={3} {...form.register("summary")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Status">
          <Select {...form.register("status")}>
            <option value="active">Active</option>
            <option value="on-hold">On hold</option>
            <option value="completed">Completed</option>
          </Select>
        </Field>
        <Field label="Due">
          <Input type="date" {...form.register("dueDate")} />
        </Field>
      </div>
      <Field label="Budget">
        <Input
          type="number"
          min={0}
          step="1"
          placeholder="optional"
          {...form.register("budget", { valueAsNumber: true })}
        />
      </Field>
      <ConfirmBar onCancel={onCancel} confirmLabel={initial ? "Save" : "Add project"} />
    </form>
  );
}
