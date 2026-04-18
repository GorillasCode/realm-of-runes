import {
  FlaskConical,
  History,
  Home,
  Landmark,
  Map,
  MapPin,
  Package,
  Skull,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/hunts", label: "Hunts", icon: Map },
  { to: "/monsters", label: "Monsters", icon: Skull },
  { to: "/hunting-places", label: "Hunting places", icon: Landmark },
  { to: "/locations", label: "Locations", icon: MapPin },
  { to: "/items", label: "Items", icon: Package },
  { to: "/runs/new", label: "Start run", icon: FlaskConical },
  { to: "/history", label: "History", icon: History },
];

export function Layout() {
  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="font-display text-xl font-semibold tracking-wide text-gold">
              LootLab
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              exploration control
            </span>
          </NavLink>
          <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-gold/15 text-gold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
