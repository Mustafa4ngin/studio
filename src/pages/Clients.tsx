import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pin, Plus, Search } from "lucide-react";
import { ClientForm } from "../components/ClientForm";
import { Empty } from "../components/Empty";
import { Modal } from "../components/Modal";
import { ClientPill } from "../components/StatusPill";
import { Button, Input, PageHeader, Select } from "../components/ui";
import type { ClientFormValues } from "../schemas";
import { useStudio } from "../store";
import type { ClientFilter } from "../types";
import { matchClient, prettyDate } from "../util";

export function Clients() {
  const clients = useStudio((s) => s.clients);
  const addClient = useStudio((s) => s.addClient);
  const togglePin = useStudio((s) => s.togglePin);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<ClientFilter>("all");
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [open, setOpen] = useState(false);

  const rows = useMemo(() => {
    return clients
      .filter((c) => (status === "all" ? true : c.status === status))
      .filter((c) => (pinnedOnly ? c.pinned : true))
      .filter((c) => matchClient(c, q))
      .slice()
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.name.localeCompare(b.name));
  }, [clients, q, status, pinnedOnly]);

  function create(values: ClientFormValues) {
    addClient({
      name: values.name,
      company: values.company,
      email: values.email,
      status: values.status,
      rate: typeof values.rate === "number" && Number.isFinite(values.rate) ? values.rate : null,
    });
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} in the book`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            New
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, company, email"
            className="pl-9"
          />
        </div>
        <button
          type="button"
          onClick={() => setPinnedOnly((v) => !v)}
          className={`h-9 rounded-md border px-3 text-sm ${
            pinnedOnly ? "border-pine bg-pine/10 text-pine-deep dark:text-pine" : "border-line text-mute"
          }`}
        >
          Pinned
        </button>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as ClientFilter)}
          className="sm:w-40"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      {rows.length === 0 ? (
        <Empty
          title={clients.length === 0 ? "No clients yet" : "Nothing matches"}
          body={
            clients.length === 0
              ? "Add the people you actually work with."
              : "Try another name or clear the filter."
          }
          action={
            clients.length === 0 ? (
              <Button onClick={() => setOpen(true)}>Add a client</Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setQ("");
                  setStatus("all");
                  setPinnedOnly(false);
                }}
              >
                Clear
              </Button>
            )
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((client) => (
            <li key={client.id} className="relative">
              <Link
                to={`/clients/${client.id}`}
                className="block rounded-xl border border-line bg-paper-2/50 p-4 hover:border-pine/50"
              >
                <div className="flex items-start justify-between gap-2 pr-8">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{client.name}</p>
                    <p className="truncate text-sm text-mute">{client.company || "Independent"}</p>
                  </div>
                  <ClientPill status={client.status} />
                </div>
                <p className="mt-3 truncate text-sm">{client.email}</p>
                <p className="mt-1 text-xs text-mute">Added {prettyDate(client.createdAt)}</p>
              </Link>
              <button
                type="button"
                aria-label={client.pinned ? "Unpin" : "Pin"}
                onClick={() => togglePin(client.id)}
                className={`absolute right-3 top-3 rounded-md p-1.5 ${
                  client.pinned ? "text-pine" : "text-mute hover:text-ink"
                }`}
              >
                <Pin size={15} fill={client.pinned ? "currentColor" : "none"} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <Modal title="New client" onClose={() => setOpen(false)}>
          <ClientForm onCancel={() => setOpen(false)} onSubmit={create} />
        </Modal>
      ) : null}
    </div>
  );
}
