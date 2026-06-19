import { Link } from "react-router-dom";
import type { Activity } from "../types";
import { prettyDateTime } from "../util";
import { Empty } from "./Empty";

export function ActivityList({ items, limit }: { items: Activity[]; limit?: number }) {
  const rows = limit ? items.slice(0, limit) : items;

  if (rows.length === 0) {
    return <Empty title="Quiet so far" body="New clients, invoices and notes show up here." />;
  }

  return (
    <ol className="divide-y divide-line">
      {rows.map((item) => (
        <li key={item.id} className="flex items-start justify-between gap-3 py-3">
          <div>
            {item.link ? (
              <Link to={item.link} className="text-sm hover:underline">
                {item.text}
              </Link>
            ) : (
              <p className="text-sm">{item.text}</p>
            )}
            <p className="mt-0.5 text-xs capitalize text-mute">{item.kind}</p>
          </div>
          <time className="shrink-0 text-xs text-mute">{prettyDateTime(item.at)}</time>
        </li>
      ))}
    </ol>
  );
}
