import { Link2 } from "lucide-react";
import { Link, NavLink, useNavigation } from "react-router";
import { cn } from "~/lib/utils";

const navItems = [
  { to: "/", label: "Shorten", end: true },
  { to: "/links", label: "Links", end: false },
];

/** Thin bar at the top of the page that shows while any navigation/submission is pending. */
function GlobalLoadingBar() {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle";

  return (
    <div
      aria-hidden
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-0.5 bg-primary transition-opacity duration-300",
        busy ? "animate-pulse opacity-100" : "opacity-0",
      )}
    />
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <GlobalLoadingBar />
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Link2 className="size-4" />
            </span>
            Shortly
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
    </div>
  );
}
