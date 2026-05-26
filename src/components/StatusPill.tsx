import type { ReactNode } from "react";
import type { ClientStatus, InvoiceStatus, ProjectStatus } from "../types";
import { cn } from "../util";

const clientLook: Record<ClientStatus, string> = {
  active: "bg-pine/12 text-pine-deep dark:text-pine",
  paused: "bg-gold/20 text-[#7a5a18] dark:text-gold",
  archived: "bg-paper-3 text-mute",
};

const projectLook: Record<ProjectStatus, string> = {
  active: "bg-pine/12 text-pine-deep dark:text-pine",
  "on-hold": "bg-gold/20 text-[#7a5a18] dark:text-gold",
  completed: "bg-paper-3 text-mute",
};

const invoiceLook: Record<InvoiceStatus, string> = {
  draft: "bg-paper-3 text-mute",
  sent: "bg-gold/20 text-[#7a5a18] dark:text-gold",
  paid: "bg-pine/12 text-pine-deep dark:text-pine",
};

function Pill({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ClientPill({ status }: { status: ClientStatus }) {
  return <Pill className={clientLook[status]}>{status}</Pill>;
}

export function ProjectPill({ status }: { status: ProjectStatus }) {
  return (
    <Pill className={projectLook[status]}>
      {status === "on-hold" ? "on hold" : status}
    </Pill>
  );
}

export function InvoicePill({ status }: { status: InvoiceStatus }) {
  return <Pill className={invoiceLook[status]}>{status}</Pill>;
}
