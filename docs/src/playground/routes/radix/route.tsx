import { RadixPalette } from "@/components/radix-palette";
import { usePaletteShortcut } from "@/hooks/use-palette-shortcut";
import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { CommandIcon, Compass, Home } from "lucide-react";
import React from "react";

export const Route = createFileRoute("/radix")({
  component: RouteComponent,
});

function RouteComponent() {
  const [open, setOpen] = React.useState(false);
  const matchRoute = useMatchRoute();
  const isExplorer = matchRoute({ to: "/radix/explorer/" }) !== false;

  usePaletteShortcut(() => setOpen(true), !open);

  return (
    <>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <p className="text-xs text-muted-foreground">Playground</p>
            <h1 className="text-3xl font-semibold tracking-tight">Radix UI</h1>
            <p className="text-sm text-muted-foreground">
              Open the palette to verify search, selection, and shortcuts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors cursor-pointer"
            >
              <CommandIcon className="w-4 h-4" />
              <span>Open Command Palette</span>
              <kbd className="ml-2 px-2 py-0.5 text-xs bg-primary/20 rounded font-mono">⌘K</kbd>
            </button>
            <Link
              to="/base-ui/"
              className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1"
            >
              Base UI Demo <span aria-hidden="true">→</span>
            </Link>
          </div>

          <nav className="flex items-center gap-1 border-b pb-0">
            <Link
              to="/radix/"
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                !isExplorer
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Home className="w-4 h-4" />
              Overview
            </Link>
            <Link
              to="/radix/explorer/"
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                isExplorer
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Compass className="w-4 h-4" />
              Explorer
            </Link>
          </nav>
        </div>
      </div>

      <Outlet />
      <RadixPalette open={open} setOpen={setOpen} />
    </>
  );
}
