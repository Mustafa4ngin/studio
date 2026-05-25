import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultProfile, seedWorkspace } from "./seed";
import type {
  Activity,
  Client,
  ClientStatus,
  Invoice,
  InvoiceStatus,
  Note,
  Profile,
  Project,
  ProjectStatus,
} from "./types";
import { nextInvoiceNumber, nowIso, uid } from "./util";

const STORAGE_KEY = "studio-workspace";

export type StudioState = {
  bootstrapped: boolean;
  profile: Profile;
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  notes: Note[];
  activity: Activity[];
};

type StudioActions = {
  hydrateIfEmpty: () => void;
  resetWorkspace: () => void;
  addClient: (input: Omit<Client, "id" | "createdAt" | "pinned">) => string;
  updateClient: (id: string, patch: Partial<Omit<Client, "id" | "createdAt">>) => void;
  removeClient: (id: string) => void;
  togglePin: (id: string) => void;
  addProject: (
    input: Omit<Project, "id" | "createdAt">,
  ) => string;
  updateProject: (id: string, patch: Partial<Omit<Project, "id" | "createdAt">>) => void;
  removeProject: (id: string) => void;
  addInvoice: (
    input: Omit<Invoice, "id" | "createdAt" | "number"> & { number?: string },
  ) => string;
  updateInvoice: (id: string, patch: Partial<Omit<Invoice, "id" | "createdAt">>) => void;
  setInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  removeInvoice: (id: string) => void;
  addNote: (clientId: string, body: string) => string;
  removeNote: (id: string) => void;
};

function seeded(): StudioState {
  return {
    bootstrapped: true,
    profile: defaultProfile,
    ...seedWorkspace(),
  };
}

function emptyState(): StudioState {
  return {
    bootstrapped: true,
    profile: defaultProfile,
    clients: [],
    projects: [],
    invoices: [],
    notes: [],
    activity: [],
  };
}

function pushActivity(
  list: Activity[],
  entry: Omit<Activity, "id" | "at"> & { at?: string },
) {
  const next: Activity = {
    id: uid(),
    at: entry.at ?? nowIso(),
    kind: entry.kind,
    text: entry.text,
    link: entry.link,
  };
  return [next, ...list].slice(0, 80);
}

export const useStudio = create<StudioState & StudioActions>()(
  persist(
    (set, get) => ({
      ...seeded(),

      hydrateIfEmpty: () => {
        const current = get();
        if (!current.bootstrapped) {
          set(seeded());
        }
      },

      resetWorkspace: () => set(emptyState()),

      addClient: (input) => {
        const id = uid();
        const client: Client = {
          ...input,
          id,
          pinned: false,
          createdAt: nowIso(),
        };
        set((s) => ({
          clients: [client, ...s.clients],
          activity: pushActivity(s.activity, {
            kind: "client",
            text: `Added ${client.name}`,
            link: `/clients/${id}`,
          }),
        }));
        return id;
      },

      updateClient: (id, patch) => {
        set((s) => ({
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }));
      },

      removeClient: (id) => {
        const client = get().clients.find((c) => c.id === id);
        set((s) => ({
          clients: s.clients.filter((c) => c.id !== id),
          projects: s.projects.filter((p) => p.clientId !== id),
          invoices: s.invoices.filter((i) => i.clientId !== id),
          notes: s.notes.filter((n) => n.clientId !== id),
          activity: pushActivity(s.activity, {
            kind: "client",
            text: `Removed ${client?.name ?? "client"}`,
            link: null,
          }),
        }));
      },

      togglePin: (id) => {
        set((s) => ({
          clients: s.clients.map((c) =>
            c.id === id ? { ...c, pinned: !c.pinned } : c,
          ),
        }));
      },

      addProject: (input) => {
        const id = uid();
        const project: Project = { ...input, id, createdAt: nowIso() };
        const client = get().clients.find((c) => c.id === input.clientId);
        set((s) => ({
          projects: [project, ...s.projects],
          activity: pushActivity(s.activity, {
            kind: "project",
            text: `Started ${project.name}${client ? ` for ${client.company || client.name}` : ""}`,
            link: `/projects/${id}`,
          }),
        }));
        return id;
      },

      updateProject: (id, patch) => {
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }));
      },

      removeProject: (id) => {
        const project = get().projects.find((p) => p.id === id);
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          invoices: s.invoices.map((inv) =>
            inv.projectId === id ? { ...inv, projectId: null } : inv,
          ),
          activity: pushActivity(s.activity, {
            kind: "project",
            text: `Removed ${project?.name ?? "project"}`,
            link: null,
          }),
        }));
      },

      addInvoice: (input) => {
        const id = uid();
        const number = input.number ?? nextInvoiceNumber(get().invoices);
        const invoice: Invoice = {
          ...input,
          id,
          number,
          createdAt: nowIso(),
        };
        const client = get().clients.find((c) => c.id === input.clientId);
        set((s) => ({
          invoices: [invoice, ...s.invoices],
          activity: pushActivity(s.activity, {
            kind: "invoice",
            text: `Drafted ${number}${client ? ` for ${client.company || client.name}` : ""}`,
            link: `/invoices/${id}`,
          }),
        }));
        return id;
      },

      updateInvoice: (id, patch) => {
        set((s) => ({
          invoices: s.invoices.map((inv) =>
            inv.id === id ? { ...inv, ...patch } : inv,
          ),
        }));
      },

      setInvoiceStatus: (id, status) => {
        const invoice = get().invoices.find((i) => i.id === id);
        if (!invoice) return;
        const client = get().clients.find((c) => c.id === invoice.clientId);
        const label =
          status === "paid"
            ? `${invoice.number} marked paid`
            : status === "sent"
              ? `Sent ${invoice.number}${client ? ` to ${client.company || client.name}` : ""}`
              : `${invoice.number} moved back to draft`;
        set((s) => ({
          invoices: s.invoices.map((inv) =>
            inv.id === id ? { ...inv, status } : inv,
          ),
          activity: pushActivity(s.activity, {
            kind: "invoice",
            text: label,
            link: `/invoices/${id}`,
          }),
        }));
      },

      removeInvoice: (id) => {
        const invoice = get().invoices.find((i) => i.id === id);
        set((s) => ({
          invoices: s.invoices.filter((i) => i.id !== id),
          activity: pushActivity(s.activity, {
            kind: "invoice",
            text: `Deleted ${invoice?.number ?? "invoice"}`,
            link: null,
          }),
        }));
      },

      addNote: (clientId, body) => {
        const id = uid();
        const client = get().clients.find((c) => c.id === clientId);
        const note: Note = { id, clientId, body, createdAt: nowIso() };
        set((s) => ({
          notes: [note, ...s.notes],
          activity: pushActivity(s.activity, {
            kind: "note",
            text: `Note on ${client?.name ?? "client"}`,
            link: `/clients/${clientId}`,
          }),
        }));
        return id;
      },

      removeNote: (id) => {
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
        }));
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
    },
  ),
);

export function clientById(id: string) {
  return useStudio.getState().clients.find((c) => c.id === id);
}

export function projectsForClient(clientId: string) {
  return useStudio.getState().projects.filter((p) => p.clientId === clientId);
}

export const clientStatuses: ClientStatus[] = ["active", "paused", "archived"];
export const projectStatuses: ProjectStatus[] = ["active", "on-hold", "completed"];
export const invoiceStatuses: InvoiceStatus[] = ["draft", "sent", "paid"];

export { STORAGE_KEY };
