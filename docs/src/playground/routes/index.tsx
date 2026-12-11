import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <div className="rounded-2xl border bg-card px-6 py-10 sm:px-10">
        <div className="flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" />
            playground
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">cmdi</h1>
          <p className="text-muted-foreground max-w-2xl">
            Demos for adapters and command palette behavior.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/radix/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
            >
              Radix UI Demo
            </Link>
            <Link
              to="/base-ui/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-medium rounded-md hover:bg-secondary/80 transition-colors"
            >
              Base UI Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
