import { createFileRoute } from "@tanstack/react-router";
import { Copy, Settings, User, FileText, Music, Image } from "lucide-react";

export const Route = createFileRoute("/base-ui/")({
  component: BaseUiDemo,
});

function BaseUiDemo() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">Default Palette Actions</h2>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase">Actions</span>
            </div>
            <ul className="text-sm space-y-1">
              <li className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Copy</span>
                <kbd className="ml-auto text-xs text-muted-foreground">⌘C</kbd>
              </li>
              <li className="flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Settings</span>
                <kbd className="ml-auto text-xs text-muted-foreground">⌘,</kbd>
              </li>
              <li className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Profile</span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground uppercase">Create New</span>
            </div>
            <ul className="text-sm space-y-1">
              <li className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                <span>New File</span>
                <kbd className="ml-auto text-xs text-muted-foreground">⌘N</kbd>
              </li>
              <li className="flex items-center gap-2">
                <Image className="w-3.5 h-3.5 text-muted-foreground" />
                <span>New Image</span>
              </li>
              <li className="flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-muted-foreground" />
                <span>New Audio</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mt-6">
          This is the default set of actions available on the Base UI adapter. 
          Navigate to the <code className="text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">Explorer</code> page to see 
          how route-specific actions are added.
        </p>
      </div>
    </div>
  );
}
