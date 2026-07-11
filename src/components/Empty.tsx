import type { ReactNode } from "react";
import { cn } from "../util";

export function Empty({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-line px-6 py-12 text-center",
        className,
      )}
    >
      <p className="font-serif text-xl">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-mute">{body}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-paper-3", className)} />;
}
