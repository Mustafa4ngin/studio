import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Empty } from "../components/Empty";
import { InvoiceForm } from "../components/InvoiceForm";
import { Modal } from "../components/Modal";
import { ProjectForm } from "../components/ProjectForm";
import { InvoicePill, ProjectPill } from "../components/StatusPill";
import { Button, Select } from "../components/ui";
import type { InvoiceFormValues, ProjectFormValues } from "../schemas";
import { useStudio } from "../store";
import type { ProjectStatus } from "../types";
import { invoiceTotal, money, prettyDate } from "../util";

export function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStudio();
  const project = store.projects.find((p) => p.id === id);
  const client = project ? store.clients.find((c) => c.id === project.clientId) : undefined;
  const invoices = store.invoices.filter((i) => i.projectId === id);
  const billed = invoices.reduce((sum, inv) => sum + invoiceTotal(inv), 0);
  const [editing, setEditing] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  if (!project) {
    return (
      <Empty
        title="Can't find that project"
        action={
          <Link to="/projects" className="text-sm underline">
            Back to projects
          </Link>
        }
      />
    );
  }

  const projectId = project.id;
  const ownerId = project.clientId;

  function save(values: ProjectFormValues) {
    store.updateProject(projectId, {
      clientId: values.clientId,
      name: values.name,
      summary: values.summary,
      status: values.status,
      dueDate: values.dueDate || null,
      budget: typeof values.budget === "number" && Number.isFinite(values.budget) ? values.budget : null,
    });
    setEditing(false);
  }

  function createInvoice(values: InvoiceFormValues) {
    const invoiceId = store.addInvoice({
      clientId: ownerId,
      projectId,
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
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-mute hover:text-ink">
        <ArrowLeft size={14} />
        Projects
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-3xl tracking-tight">{project.name}</h1>
            <ProjectPill status={project.status} />
          </div>
          {client ? (
            <p className="mt-1 text-mute">
              <Link to={`/clients/${client.id}`} className="hover:underline">
                {client.company || client.name}
              </Link>
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={project.status}
            onChange={(e) =>
              store.updateProject(project.id, { status: e.target.value as ProjectStatus })
            }
            className="w-36"
          >
            <option value="active">Active</option>
            <option value="on-hold">On hold</option>
            <option value="completed">Completed</option>
          </Select>
          <Button variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirm(`Remove ${project.name}? Invoices stay, just unlinked.`)) {
                store.removeProject(project.id);
                navigate("/projects");
              }
            }}
          >
            Remove
          </Button>
        </div>
      </div>

      {project.summary ? <p className="mt-4 max-w-2xl text-sm leading-6">{project.summary}</p> : null}

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line px-4 py-3">
          <dt className="text-xs uppercase tracking-wide text-mute">Due</dt>
          <dd className="mt-1 text-lg">{prettyDate(project.dueDate)}</dd>
        </div>
        <div className="rounded-xl border border-line px-4 py-3">
          <dt className="text-xs uppercase tracking-wide text-mute">Budget</dt>
          <dd className="mt-1 text-lg">
            {project.budget != null ? money(project.budget, store.profile.currency) : "—"}
          </dd>
        </div>
        <div className="rounded-xl border border-line px-4 py-3">
          <dt className="text-xs uppercase tracking-wide text-mute">Billed</dt>
          <dd className="mt-1 text-lg">{money(billed, store.profile.currency)}</dd>
        </div>
      </dl>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-xl">Invoices</h2>
          <Button onClick={() => setInvoiceOpen(true)}>New invoice</Button>
        </div>
        {invoices.length === 0 ? (
          <Empty title="Nothing billed on this yet" />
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
                    <p className="text-xs text-mute">Issued {prettyDate(inv.issuedOn)}</p>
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

      {editing ? (
        <Modal title="Edit project" onClose={() => setEditing(false)}>
          <ProjectForm
            clients={store.clients}
            initial={project}
            onCancel={() => setEditing(false)}
            onSubmit={save}
          />
        </Modal>
      ) : null}

      {invoiceOpen ? (
        <Modal title="New invoice" wide onClose={() => setInvoiceOpen(false)}>
          <InvoiceForm
            clients={store.clients}
            projects={store.projects}
            currency={store.profile.currency}
            lockClient={project.clientId}
            initial={{
              ...{
                id: "",
                number: "",
                createdAt: "",
                clientId: project.clientId,
                projectId: project.id,
                status: "draft",
                issuedOn: new Date().toISOString().slice(0, 10),
                dueOn: "",
                notes: "",
                items: [{ id: crypto.randomUUID(), description: project.name, qty: 1, rate: project.budget ?? 0 }],
              },
            }}
            onCancel={() => setInvoiceOpen(false)}
            onSubmit={createInvoice}
          />
        </Modal>
      ) : null}
    </div>
  );
}
