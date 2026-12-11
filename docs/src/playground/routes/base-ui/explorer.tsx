import { BASE_UI_PALETTE_ID } from "@/components/base-ui-palette";
import { useCommandActions } from "@cmdi/base-ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, ArrowLeft, Zap } from "lucide-react";

export const Route = createFileRoute("/base-ui/explorer")({
  component: RouteComponent,
});

function RouteComponent() {
  useCommandActions(BASE_UI_PALETTE_ID, [
    {
      value: "Jump to How It Works",
      keywords: ["explain", "guide", "details", "base ui"],
      onSelect: () => {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        window.requestAnimationFrame(() => {
          document
            .getElementById("how-it-works")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      },
    },
  ]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            to="/base-ui/"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Overview
          </Link>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-primary/10">
              <Compass className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">Explorer Mode</h2>
          </div>

          <p className="text-muted-foreground mb-6">
            On this page, we add a custom action to the command palette that demonstrates
            route-specific functionality. Try opening the palette (⌘K) and searching for "How it
            works".
          </p>

          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="font-medium text-sm">Current Page Actions</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                • <code className="text-foreground">Jump to How It Works</code> - Scrolls to the
                explanation below
              </li>
            </ul>
          </div>
        </div>

        <div id="how-it-works" className="rounded-xl border bg-card p-6">
          <h3 className="font-medium mb-3">How it works</h3>
          <p className="text-sm text-muted-foreground">
            The{" "}
            <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">
              useCommandActions
            </code>{" "}
            hook registers route-specific actions against the{" "}
            <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">
              base-ui-playground
            </code>{" "}
            palette. Those actions only render where{" "}
            <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">
              Command.Actions
            </code>{" "}
            is placed inside that palette.
          </p>
        </div>
      </div>
    </div>
  );
}
