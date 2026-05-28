import { NavLink } from "react-router-dom";
import { FileText, FolderKanban, LayoutDashboard, Moon, Sun, Users } from "lucide-react";
import { useTheme } from "../theme";
import { useStudio } from "../store";
import { cn } from "../util";

const links = [
  { to: "/", label: "Desk", icon: LayoutDashboard, end: true },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/invoices", label: "Invoices", icon: FileText },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { theme, toggle } = useTheme();
  const profile = useStudio((s) => s.profile);

  return (
    <aside className="flex h-full flex-col border-r border-line bg-paper-2 px-3 py-5">
      <div className="px-2">
        <p className="font-serif text-2xl leading-none">{profile.studio}</p>
        <p className="mt-1 text-xs text-mute">{profile.name}</p>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-0.5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm",
                isActive ? "bg-paper text-ink" : "text-mute hover:bg-paper/70 hover:text-ink",
              )
            }
          >
            <link.icon size={16} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={toggle}
        className="mt-4 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-mute hover:bg-paper/70 hover:text-ink"
      >
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        {theme === "dark" ? "Light" : "Dark"}
      </button>
    </aside>
  );
}
