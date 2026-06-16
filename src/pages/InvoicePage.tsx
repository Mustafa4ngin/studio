import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { Empty } from "../components/Empty";
import { InvoiceForm } from "../components/InvoiceForm";
import { InvoiceSheet } from "../components/InvoiceSheet";
import { Modal } from "../components/Modal";
import { InvoicePill } from "../components/StatusPill";
import { Button, Select } from "../components/ui";
import type { InvoiceFormValues } from "../schemas";
import { useStudio } from "../store";
import type { InvoiceStatus } from "../types";
import { invoiceTotal, money, prettyDate } from "../util";

export function InvoicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStudio();
  const invoice = store.invoices.find((i) => i.id === id);
  const client = invoice ? store.clients.find((c) => c.id === invoice.clientId) : undefined;
  const project = invoice?.projectId
    ? store.projects.find((p) => p.id === invoice.projectId)
    : undefined;
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);

  if (!invoice) {
    return (
      <Empty
        title="Can't find that invoice"
        action={
          <Link to="/invoices" className="text-sm underline">
            Back to invoices
          </Link>
        }
      />
    );
  }

  const invoiceId = invoice.id;

  function save(values: InvoiceFormValues) {
    store.updateInvoice(invoiceId, {
      clientId: values.clientId,
      projectId: values.projectId || null,
      status: values.status,
      issuedOn: values.issuedOn,
      dueOn: values.dueOn,
      notes: values.notes,
      items: values.items,
    });
    setEditing(false);
  }

  return (
    <div>
      <Link to="/invoices" className="no-print mb-4 inline-flex items-center gap-1 text-sm text-mute hover:text-ink">
        <ArrowLeft size={14} />
        Invoices
      </Link>

      <div className="no-print flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-3xl tracking-tight">{invoice.number}</h1>
            <InvoicePill status={invoice.status} />
          </div>
          <p className="mt-1 text-mute">
            {client ? (
              <Link to={`/clients/${client.id}`} className="hover:underline">
                {client.company || client.name}
              </Link>
            ) : (
              "Unknown client"
            )}
            {project ? (
              <>
                {" · "}
                <Link to={`/projects/${project.id}`} className="hover:underline">
                  {project.name}
                </Link>
              </>
            ) : null}
          </p>
          <p className="mt-1 text-sm text-mute">
            Issued {prettyDate(invoice.issuedOn)} · due {prettyDate(invoice.dueOn)} ·{" "}
            {money(invoiceTotal(invoice), store.profile.currency)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={invoice.status}
            onChange={(e) =>
              store.setInvoiceStatus(invoice.id, e.target.value as InvoiceStatus)
            }
            className="w-32"
          >
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
          </Select>
          <Button variant="outline" onClick={() => setPreview(true)}>
            Preview
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer size={15} />
            Print
          </Button>
          <Button variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirm(`Delete ${invoice.number}?`)) {
                store.removeInvoice(invoice.id);
                navigate("/invoices");
              }
            }}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <InvoiceSheet
          invoice={invoice}
          client={client}
          project={project}
          profile={store.profile}
        />
      </div>

      {editing ? (
        <Modal title={`Edit ${invoice.number}`} wide onClose={() => setEditing(false)}>
          <InvoiceForm
            clients={store.clients}
            projects={store.projects}
            currency={store.profile.currency}
            initial={invoice}
            onCancel={() => setEditing(false)}
            onSubmit={save}
          />
        </Modal>
      ) : null}

      {preview ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 p-4 sm:p-10">
          <div className="mx-auto mb-4 flex max-w-[720px] justify-end gap-2">
            <Button variant="outline" className="bg-paper" onClick={() => window.print()}>
              Print
            </Button>
            <Button className="bg-paper text-ink" variant="outline" onClick={() => setPreview(false)}>
              Close
            </Button>
          </div>
          <InvoiceSheet
            invoice={invoice}
            client={client}
            project={project}
            profile={store.profile}
          />
        </div>
      ) : null}
    </div>
  );
}
