import { Link, Outlet, createRootRoute } from "@tanstack/react-router";

import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-medium text-sm">
              <span>cmdi playground</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link
                to="/"
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
              Home
            </Link>
            <Link
              to="/radix"
              activeProps={{ className: "text-foreground font-medium" }}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Radix UI
            </Link>
            <Link
              to="/base-ui"
              activeProps={{ className: "text-foreground font-medium" }}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Base UI
            </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a
              href="https://github.com/luxass/cmdi"
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
