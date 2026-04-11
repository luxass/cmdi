import { createFileRoute } from "@tanstack/react-router";
import { Copy, Home, Map, Palette, Zap } from "lucide-react";

export const Route = createFileRoute("/base-ui/")({
  component: BaseUiDemo,
});

function BaseUiDemo() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Current Palette Actions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase">
                Navigation
              </span>
            </div>
            <ul className="text-sm space-y-1">
              <li className="flex items-center gap-2">
                <Home className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Go to Home</span>
              </li>
              <li className="flex items-center gap-2">
                <Map className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Go to Radix Demo</span>
              </li>
              <li className="flex items-center gap-2">
                <Map className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Go to Base UI Demo</span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase">Utilities</span>
            </div>
            <ul className="text-sm space-y-1">
              <li className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Copy Page URL</span>
              </li>
              <li className="flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-blue-500" />
                <span>Set Background Blue</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-lg bg-muted p-4 mt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              Explorer Page
            </span>
          </div>
          <ul className="text-sm space-y-1">
            <li className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Jump to How It Works</span>
            </li>
          </ul>
        </div>

        <p className="text-sm text-muted-foreground mt-6">
          The layout-mounted palette provides shared navigation and utility actions. The
          <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs"> Explorer </code>
          page adds its own route-scoped action with
          <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">
            {" "}
            useCommandActions{" "}
          </code>
          .
        </p>
      </div>
    </div>
  );
}
