import { ThemeSelect } from "@/components/theme-select";
import { applyBackground } from "@/lib/background";
import { Link, Outlet, createRootRoute } from "@tanstack/react-router";
import { Home, Compass, Search, AlertCircle } from "lucide-react";
import { useEffect } from "react";

import "../styles.css";

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
});

function RootComponent() {
  useEffect(() => {
    applyBackground();
  }, []);

  return (
    <div className="min-h-screen">
      <header className="h-16 border-b border-nav-border bg-nav">
        <div className="flex h-full items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-8">
            <div className="flex items-baseline gap-2">
              <a href="/" className="text-xl font-semibold text-brand">
                cmdi
              </a>
              <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
                playground
              </Link>
            </div>
            <nav className="flex items-center gap-5 text-sm">
              <Link
                to="/radix/"
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Radix UI
              </Link>
              <Link
                to="/base-ui/"
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Base UI
              </Link>
              <Link
                to="/workspace/"
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Workspace
              </Link>
              <Link
                to="/lab/"
                activeProps={{ className: "text-foreground font-medium" }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Lab
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <ThemeSelect />
            <a href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              Docs
            </a>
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

function NotFound() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="flex flex-col items-center justify-center gap-8 text-center">
        <div className="rounded-full bg-destructive/10 p-4">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-bold tracking-tight">404</h1>
          <p className="text-lg text-muted-foreground">The page you're looking for doesn't exist</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            to="/radix/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-input bg-background font-medium rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <Compass className="w-4 h-4" />
            Radix Demo
          </Link>
          <Link
            to="/base-ui/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-input bg-background font-medium rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <Search className="w-4 h-4" />
            Base UI Demo
          </Link>
        </div>

        <p className="text-sm text-muted-foreground mt-8 max-w-md">
          You can also try opening the command palette (⌘K) to navigate quickly.
        </p>
      </div>
    </div>
  );
}
