import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./ui";

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <button
        type="button"
        className="absolute inset-0 bg-ink/30 dark:bg-black/50"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`relative z-10 mt-6 w-full rounded-xl border border-line bg-paper p-5 shadow-xl ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="modal-title" className="font-serif text-2xl">
            {title}
          </h2>
          <Button variant="ghost" className="h-8 w-8 px-0" onClick={onClose} aria-label="Close">
            <X size={16} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmBar({
  onCancel,
  onConfirm,
  confirmLabel = "Save",
  busy,
}: {
  onCancel: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  busy?: boolean;
}) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <Button variant="ghost" onClick={onCancel} type="button">
        Cancel
      </Button>
      <Button type="submit" onClick={onConfirm} disabled={busy}>
        {confirmLabel}
      </Button>
    </div>
  );
}
