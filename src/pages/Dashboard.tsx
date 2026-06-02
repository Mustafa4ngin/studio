import { Link } from "react-router-dom";
import { ActivityList } from "../components/ActivityList";
import { InvoicePill, ProjectPill } from "../components/StatusPill";
import { PageHeader } from "../components/ui";
import { useStudio } from "../store";
import { invoiceTotal, money, prettyDate } from "../util";

export function Dashboard() {
  const { clients, projects, invoices, activity, profile } = useStudio();

  const activeProjects = projects.filter((p) => p.status === "active");
  const openInvoices = invoices.filter((i) => i.status === "sent");
  const drafts = invoices.filter((i) => i.status === "draft");
  const outstanding = openInvoices.reduce((sum, inv) => sum + invoiceTotal(inv), 0);
  const pinned = clients.filter((c) => c.pinned);

  const stats = [
    { label: "Active projects", value: String(activeProjects.length), to: "/projects" },
    { label: "Waiting on payment", value: money(outstanding, profile.currency), to: "/invoices" },
    { label: "Drafts", value: String(drafts.length), to: "/invoices" },
    { label: "Clients", value: String(clients.filter((c) => c.status === "active").length), to: "/clients" },
  ];

  return (
    <div>
      <PageHeader title="Desk" subtitle={`Good to have you back, ${profile.name}.`} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="rounded-xl border border-line bg-paper-2/50 px-4 py-4 hover:border-pine/40"
          >
            <p className="text-xs uppercase tracking-wide text-mute">{stat.label}</p>
            <p className="mt-2 font-serif text-3xl">{stat.value}</p>
          </Link>
        ))}
      </div>

      {pinned.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-3 font-serif text-xl">Pinned</h2>
          <div className="flex flex-wrap gap-2">
            {pinned.map((c) => (
              <Link
                key={c.id}
                to={`/clients/${c.id}`}
                className="rounded-full border border-line bg-paper-2 px-3 py-1 text-sm hover:border-pine/40"
              >
                {c.name}
                {c.company ? <span className="text-mute"> · {c.company}</span> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif text-xl">In flight</h2>
            <Link to="/projects" className="text-xs text-mute hover:text-ink">
              All projects
            </Link>
          </div>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {activeProjects.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-mute">Nothing active right now.</li>
            ) : (
              activeProjects.map((p) => {
                const client = clients.find((c) => c.id === p.clientId);
                return (
                  <li key={p.id}>
                    <Link
                      to={`/projects/${p.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-2/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="truncate text-xs text-mute">
                          {client?.company || client?.name} · due {prettyDate(p.dueDate)}
                        </p>
                      </div>
                      <ProjectPill status={p.status} />
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif text-xl">Open invoices</h2>
            <Link to="/invoices" className="text-xs text-mute hover:text-ink">
              All invoices
            </Link>
          </div>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {openInvoices.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-mute">Nothing outstanding.</li>
            ) : (
              openInvoices.map((inv) => {
                const client = clients.find((c) => c.id === inv.clientId);
                return (
                  <li key={inv.id}>
                    <Link
                      to={`/invoices/${inv.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-paper-2/60"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{inv.number}</p>
                        <p className="truncate text-xs text-mute">
                          {client?.company || client?.name} · due {prettyDate(inv.dueOn)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm tabular-nums">
                          {money(invoiceTotal(inv), profile.currency)}
                        </span>
                        <InvoicePill status={inv.status} />
                      </div>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-serif text-xl">Recent</h2>
        <div className="rounded-xl border border-line px-4">
          <ActivityList items={activity} limit={8} />
        </div>
      </section>
    </div>
  );
}
