export type ClientStatus = "active" | "paused" | "archived";
export type ProjectStatus = "active" | "on-hold" | "completed";
export type InvoiceStatus = "draft" | "sent" | "paid";
export type ActivityKind = "client" | "project" | "invoice" | "note";

export type ClientFilter = "all" | ClientStatus;
export type ProjectFilter = "all" | ProjectStatus;
export type InvoiceFilter = "all" | InvoiceStatus;

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  status: ClientStatus;
  pinned: boolean;
  rate: number | null;
  createdAt: string;
};

export type Project = {
  id: string;
  clientId: string;
  name: string;
  summary: string;
  status: ProjectStatus;
  dueDate: string | null;
  budget: number | null;
  createdAt: string;
};

export type LineItem = {
  id: string;
  description: string;
  qty: number;
  rate: number;
};

export type Invoice = {
  id: string;
  number: string;
  clientId: string;
  projectId: string | null;
  status: InvoiceStatus;
  issuedOn: string;
  dueOn: string;
  items: LineItem[];
  notes: string;
  createdAt: string;
};

export type Note = {
  id: string;
  clientId: string;
  body: string;
  createdAt: string;
};

export type Activity = {
  id: string;
  at: string;
  kind: ActivityKind;
  text: string;
  link: string | null;
};

export type Profile = {
  name: string;
  studio: string;
  email: string;
  currency: string;
};
