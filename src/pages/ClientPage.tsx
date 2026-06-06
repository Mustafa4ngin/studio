import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pin, Plus } from "lucide-react";
import { ClientForm } from "../components/ClientForm";
import { Empty } from "../components/Empty";
import { InvoiceForm } from "../components/InvoiceForm";
import { Modal } from "../components/Modal";
import { Notes } from "../components/Notes";
import { ProjectForm } from "../components/ProjectForm";
import { InvoicePill, ProjectPill } from "../components/StatusPill";
import { Button } from "../components/ui";
import type { ClientFormValues, InvoiceFormValues, ProjectFormValues } from "../schemas";
import { useStudio } from "../store";
import { invoiceTotal, money, prettyDate } from "../util";

export function ClientPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStudio();
  const client = store.clients.find((c) => c.id === id);
  const projects = store.projects.filter((p) => p.clientId === id);
  const invoices = store.invoices.filter((i) => i.clientId === id);
  const notes = store.notes.filter((n) => n.clientId === id);
  const [editing, setEditing] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  if (!client || !id) {
    return (
      <Empty
        title="Can't find that client"
        body="They may have been removed."
        action={
          <Link to="/clients" className="text-sm underline">
            Back to clients
          </Link>
        }
      />
    );
  }

  const clientId = client.id;

  function save(values: ClientFormValues) {
    store.updateClient(clientId, {
      name: values.name,
      company: values.company,
      email: values.email,
      status: values.status,
      rate: typeof values.rate === "number" && Number.isFinite(values.rate) ? values.rate : null,
    });
    setEditing(false);
  }

  function createProject(values: ProjectFormValues) {
    const projectId = store.addProject({
      clientId,
      name: values.name,
      summary: values.summary,
      status: values.status,
      dueDate: values.dueDate || null,
      budget: typeof values.budget === "number" && Number.isFinite(values.budget) ? values.budget : null,
    });
    setProjectOpen(false);
    navigate(`/projects/${projectId}`);
  }

  function createInvoice(values: InvoiceFormValues) {
    const invoiceId = store.addInvoice({
      clientId,
      projectId: values.projectId || null,
      status: values.status,
      issuedOn: values.issuedOn,
      dueOn: values.dueOn,
      notes: values.notes,
      items: values.items,
    });
    setInvoiceOpen(false);
    navigate(`/invoices/${invoiceId}`);
  }

  return (
    <div>
      <Link to="/clients" className="mb-4 inline-flex items-center gap-1 text-sm text-mute hover:text-ink">
        <ArrowLeft size={14} />
        Clients
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl tracking-tight">{client.name}</h1>
            <button
              type="button"
              aria-label={client.pinned ? "Unpin" : "Pin"}
              onClick={() => store.togglePin(client.id)}
              className={client.pinned ? "text-pine" : "text-mute hover:text-ink"}
            >
              <Pin size={18} fill={client.pinned ? "currentColor" : "none"} />
            </button>
          </div>
          <p className="mt-1 text-mute">{client.company || "Independent"}</p>
          <p className="text-sm">
            <a href={`mailto:${client.email}`} className="hover:underline">
              {client.email}
            </a>
            {client.rate ? (
              <span className="text-mute"> · {money(client.rate, store.profile.currency)}/day</span>
            ) : null}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirm(`Remove ${client.name}? Projects and invoices go with them.`)) {
                store.removeClient(client.id);
                navigate("/clients");
              }
            }}
          >
            Remove
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-10">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl">Projects</h2>
              <Button variant="ghost" className="h-8" onClick={() => setProjectOpen(true)}>
                <Plus size={14} />
                Project
              </Button>
            </div>
            {projects.length === 0 ? (
              <Empty title="No projects" body="Start one when the work is real." />
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {projects.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/projects/${p.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-2/60"
                    >
                      <div>
                        <p className="text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-mute">Due {prettyDate(p.dueDate)}</p>
                      </div>
                      <ProjectPill status={p.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl">Invoices</h2>
              <Button variant="ghost" className="h-8" onClick={() => setInvoiceOpen(true)}>
                <Plus size={14} />
                Invoice
              </Button>
            </div>
            {invoices.length === 0 ? (
              <Empty title="No invoices" />
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {invoices.map((inv) => (
                  <li key={inv.id}>
                    <Link
                      to={`/invoices/${inv.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-2/60"
                    >
                      <div>
                        <p className="text-sm font-medium">{inv.number}</p>
                        <p className="text-xs text-mute">{prettyDate(inv.issuedOn)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm tabular-nums">
                          {money(invoiceTotal(inv), store.profile.currency)}
                        </span>
                        <InvoicePill status={inv.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <Notes
          notes={notes}
          onAdd={(body) => store.addNote(client.id, body)}
          onRemove={store.removeNote}
        />
      </div>

      {editing ? (
        <Modal title="Edit client" onClose={() => setEditing(false)}>
          <ClientForm initial={client} onCancel={() => setEditing(false)} onSubmit={save} />
        </Modal>
      ) : null}

      {projectOpen ? (
        <Modal title="New project" onClose={() => setProjectOpen(false)}>
          <ProjectForm
            clients={store.clients}
            lockClient={client.id}
            onCancel={() => setProjectOpen(false)}
            onSubmit={createProject}
          />
        </Modal>
      ) : null}

      {invoiceOpen ? (
        <Modal title="New invoice" wide onClose={() => setInvoiceOpen(false)}>
          <InvoiceForm
            clients={store.clients}
            projects={store.projects}
            currency={store.profile.currency}
            lockClient={client.id}
            onCancel={() => setInvoiceOpen(false)}
            onSubmit={createInvoice}
          />
        </Modal>
      ) : null}
    </div>
  );
}
