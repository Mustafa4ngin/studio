import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Note } from "../types";
import { prettyDateTime } from "../util";
import { Button, Textarea } from "./ui";
import { Empty } from "./Empty";

export function Notes({
  notes,
  onAdd,
  onRemove,
}: {
  notes: Note[];
  onAdd: (body: string) => void;
  onRemove: (id: string) => void;
}) {
  const [body, setBody] = useState("");

  return (
    <section>
      <h2 className="mb-3 font-serif text-xl">Notes</h2>
      <form
        className="mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          const next = body.trim();
          if (!next) return;
          onAdd(next);
          setBody("");
        }}
      >
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Something to remember…"
          rows={3}
        />
        <div className="mt-2 flex justify-end">
          <Button type="submit" disabled={!body.trim()}>
            Add note
          </Button>
        </div>
      </form>
      {notes.length === 0 ? (
        <Empty title="No notes yet" body="Quick things you don't want in email." />
      ) : (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-line bg-paper-2/60 px-3 py-2">
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                <Button
                  variant="ghost"
                  className="h-8 w-8 shrink-0 px-0"
                  aria-label="Delete note"
                  onClick={() => onRemove(note.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
              <p className="mt-1 text-xs text-mute">{prettyDateTime(note.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
