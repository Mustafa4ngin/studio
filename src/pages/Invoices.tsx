import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { Empty } from "../components/Empty";
import { InvoiceForm } from "../components/InvoiceForm";
import { Modal } from "../components/Modal";
import { InvoicePill } from "../components/StatusPill";
import { Button, Input, PageHeader, Select } from "../components/ui";
import type { InvoiceFormValues } from "../schemas";
import { useStudio } from "../store";
import type { InvoiceStatus } from "../types";
import { invoiceTotal, money, prettyDate } from "../util";

export function Invoices() {
  const store = useStudio();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | InvoiceStatus>("all");
  const [clientId, setClientId] = useState("all");
  const [open, setOpen] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return store.invoices.filter((inv) => {
      if (status !== "all" && inv.status !== status) return false;
      if (clientId !== "all" && inv.clientId !== clientId) return false;
      if (!needle) return true;
      const client = store.clients.find((c) => c.id === inv.clientId);
      return (
        inv.number.toLowerCase().includes(needle) ||
        (client && (client.name + client.company).toLowerCase().includes(needle))
      );
    });
  }, [store.invoices, store.clients, q, status, clientId]);

  function create(values: InvoiceFormValues) {
    store.addInvoice({
      clientId: values.clientId,
      projectId: values.projectId || null,
      status: values.status,
      issuedOn: values.issuedOn,
      dueOn: values.dueOn,
      notes: values.notes,
      items: values.items,
    });
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle={`${store.invoices.filter((i) => i.status === "sent").length} waiting`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            New
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 lg:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search number or client"
            className="pl-9"
          />
        </div>
        <Select value={clientId} onChange={(e) => setClientId(e.target.value)} className="lg:w-56">
          <option value="all">All clients</option>
          {store.clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company || c.name}
            </option>
          ))}
        </Select>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as "all" | InvoiceStatus)}
          className="lg:w-40"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
        </Select>
      </div>

      {rows.length === 0 ? (
        <Empty
          title={store.invoices.length === 0 ? "No invoices" : "Nothing matches"}
          body={store.invoices.length === 0 ? "Create one when you're ready to bill." : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-mute">
              <tr>
                <th className="px-4 py-2 font-medium">Number</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium">Issued</th>
                <th className="px-4 py-2 font-medium">Due</th>
                <th className="px-4 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((inv) => {
                const client = store.clients.find((c) => c.id === inv.clientId);
                return (
                  <tr key={inv.id} className="border-b border-line last:border-0 hover:bg-paper-2/50">
                    <td className="px-4 py-3">
                      <Link to={`/invoices/${inv.id}`} className="font-medium hover:underline">
                        {inv.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-mute">
                      {client ? (
                        <Link to={`/clients/${client.id}`} className="hover:text-ink hover:underline">
                          {client.company || client.name}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{prettyDate(inv.issuedOn)}</td>
                    <td className="px-4 py-3 tabular-nums">{prettyDate(inv.dueOn)}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {money(invoiceTotal(inv), store.profile.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <InvoicePill status={inv.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {open ? (
        <Modal title="New invoice" wide onClose={() => setOpen(false)}>
          <InvoiceForm
            clients={store.clients.filter((c) => c.status !== "archived")}
            projects={store.projects}
            currency={store.profile.currency}
            onCancel={() => setOpen(false)}
            onSubmit={create}
          />
        </Modal>
      ) : null}
    </div>
  );
}
