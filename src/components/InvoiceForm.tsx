import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import type { Client, Invoice, Project } from "../types";
import { invoiceSchema, type InvoiceFormValues } from "../schemas";
import { invoiceTotal, money, uid } from "../util";
import { ConfirmBar } from "./Modal";
import { Button, Field, Input, Select, Textarea } from "./ui";

export function InvoiceForm({
  clients,
  projects,
  currency,
  initial,
  lockClient,
  onCancel,
  onSubmit,
}: {
  clients: Client[];
  projects: Project[];
  currency: string;
  initial?: Invoice;
  lockClient?: string;
  onCancel: () => void;
  onSubmit: (values: InvoiceFormValues) => void;
}) {
  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      clientId: initial?.clientId ?? lockClient ?? "",
      projectId: initial?.projectId ?? "",
      status: initial?.status ?? "draft",
      issuedOn: initial?.issuedOn ?? new Date().toISOString().slice(0, 10),
      dueOn: initial?.dueOn ?? "",
      notes: initial?.notes ?? "",
      items: initial?.items ?? [{ id: uid(), description: "", qty: 1, rate: 0 }],
    },
  });

  const items = useFieldArray({ control: form.control, name: "items" });
  const clientId = useWatch({ control: form.control, name: "clientId" });
  const watchedItems = useWatch({ control: form.control, name: "items" });
  const related = projects.filter((p) => p.clientId === clientId);
  const total = invoiceTotal({ items: watchedItems ?? [] });

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Client" error={form.formState.errors.clientId?.message}>
          <Select
            disabled={Boolean(lockClient)}
            {...form.register("clientId", {
              onChange: () => form.setValue("projectId", ""),
            })}
          >
            <option value="">Select…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company || c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Project">
          <Select {...form.register("projectId")}>
            <option value="">None</option>
            {related.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Status">
          <Select {...form.register("status")}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
          </Select>
        </Field>
        <Field label="Issued" error={form.formState.errors.issuedOn?.message}>
          <Input type="date" {...form.register("issuedOn")} />
        </Field>
        <Field label="Due" error={form.formState.errors.dueOn?.message}>
          <Input type="date" {...form.register("dueOn")} />
        </Field>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-mute">Lines</span>
          <Button
            variant="ghost"
            className="h-8"
            onClick={() => items.append({ id: uid(), description: "", qty: 1, rate: 0 })}
          >
            <Plus size={14} />
            Line
          </Button>
        </div>
        {form.formState.errors.items?.message ? (
          <p className="text-xs text-clay">{form.formState.errors.items.message}</p>
        ) : null}
        <div className="space-y-2">
          {items.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 items-start gap-2">
              <div className="col-span-12 sm:col-span-6">
                <Input
                  placeholder="Description"
                  {...form.register(`items.${index}.description`)}
                />
                {form.formState.errors.items?.[index]?.description ? (
                  <p className="mt-1 text-xs text-clay">
                    {form.formState.errors.items[index]?.description?.message}
                  </p>
                ) : null}
              </div>
              <div className="col-span-4 sm:col-span-2">
                <Input
                  type="number"
                  min={0}
                  step="0.25"
                  {...form.register(`items.${index}.qty`, { valueAsNumber: true })}
                />
              </div>
              <div className="col-span-5 sm:col-span-3">
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  {...form.register(`items.${index}.rate`, { valueAsNumber: true })}
                />
              </div>
              <div className="col-span-3 flex justify-end sm:col-span-1">
                <Button
                  variant="ghost"
                  className="h-9 w-9 px-0"
                  aria-label="Remove line"
                  onClick={() => items.remove(index)}
                  disabled={items.fields.length === 1}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <p className="text-right text-sm">
          <span className="text-mute">Total </span>
          <span className="font-medium">{money(total, currency)}</span>
        </p>
      </div>

      <Field label="Notes">
        <Textarea rows={2} placeholder="Shown on the invoice" {...form.register("notes")} />
      </Field>

      <ConfirmBar onCancel={onCancel} confirmLabel={initial ? "Save" : "Create invoice"} />
    </form>
  );
}
