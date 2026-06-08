import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { Empty } from "../components/Empty";
import { Modal } from "../components/Modal";
import { ProjectForm } from "../components/ProjectForm";
import { ProjectPill } from "../components/StatusPill";
import { Button, Input, PageHeader, Select } from "../components/ui";
import type { ProjectFormValues } from "../schemas";
import { useStudio } from "../store";
import type { ProjectStatus } from "../types";
import { money, prettyDate } from "../util";

export function Projects() {
  const store = useStudio();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");
  const [clientId, setClientId] = useState("all");
  const [open, setOpen] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return store.projects.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (clientId !== "all" && p.clientId !== clientId) return false;
      if (!needle) return true;
      const client = store.clients.find((c) => c.id === p.clientId);
      return (
        p.name.toLowerCase().includes(needle) ||
        p.summary.toLowerCase().includes(needle) ||
        (client && (client.name + client.company).toLowerCase().includes(needle))
      );
    });
  }, [store.projects, store.clients, q, status, clientId]);

  function create(values: ProjectFormValues) {
    store.addProject({
      clientId: values.clientId,
      name: values.name,
      summary: values.summary,
      status: values.status,
      dueDate: values.dueDate || null,
      budget: typeof values.budget === "number" && Number.isFinite(values.budget) ? values.budget : null,
    });
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle={`${store.projects.filter((p) => p.status === "active").length} active`}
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
            placeholder="Search projects"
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
          onChange={(e) => setStatus(e.target.value as "all" | ProjectStatus)}
          className="lg:w-40"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="on-hold">On hold</option>
          <option value="completed">Completed</option>
        </Select>
      </div>

      {rows.length === 0 ? (
        <Empty
          title={store.projects.length === 0 ? "No projects" : "Nothing matches"}
          body={store.projects.length === 0 ? "Open one when a client says yes." : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-mute">
              <tr>
                <th className="px-4 py-2 font-medium">Project</th>
                <th className="px-4 py-2 font-medium">Client</th>
                <th className="px-4 py-2 font-medium">Due</th>
                <th className="px-4 py-2 font-medium">Budget</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const client = store.clients.find((c) => c.id === p.clientId);
                return (
                  <tr key={p.id} className="border-b border-line last:border-0 hover:bg-paper-2/50">
                    <td className="px-4 py-3">
                      <Link to={`/projects/${p.id}`} className="font-medium hover:underline">
                        {p.name}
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
                    <td className="px-4 py-3 tabular-nums">{prettyDate(p.dueDate)}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {p.budget != null ? money(p.budget, store.profile.currency) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <ProjectPill status={p.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {open ? (
        <Modal title="New project" onClose={() => setOpen(false)}>
          <ProjectForm
            clients={store.clients.filter((c) => c.status !== "archived")}
            onCancel={() => setOpen(false)}
            onSubmit={create}
          />
        </Modal>
      ) : null}
    </div>
  );
}
