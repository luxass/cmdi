import { createFileRoute, Link } from "@tanstack/react-router";
import { Command, useCommandShortcutDefault } from "@cmdi/base-ui";
import {
  Copy,
  ClipboardPaste,
  Settings,
  User,
  FileText,
  Image,
  Music,
  Command as CommandIcon,
  SearchIcon,
} from "lucide-react";
import * as React from "react";

export const Route = createFileRoute("/base-ui")({
  component: BaseUIDemo,
});

const actions = [
  {
    value: "copy",
    label: "Copy",
    icon: Copy,
    keywords: ["duplicate", "clipboard"],
    shortcut: "⌘C",
  },
  {
    value: "paste",
    label: "Paste",
    icon: ClipboardPaste,
    keywords: ["insert", "clipboard"],
    shortcut: "⌘V",
  },
  {
    value: "settings",
    label: "Settings",
    icon: Settings,
    keywords: ["preferences", "config"],
    shortcut: "⌘,",
  },
  { value: "profile", label: "Profile", icon: User, keywords: ["account", "user"] },
  {
    value: "new-file",
    label: "New File",
    icon: FileText,
    keywords: ["create", "document"],
    shortcut: "⌘N",
  },
  { value: "new-image", label: "New Image", icon: Image, keywords: ["create", "picture", "photo"] },
  { value: "new-audio", label: "New Audio", icon: Music, keywords: ["create", "sound", "music"] },
];

function BaseUIDemo() {
  const [open, setOpen] = React.useState(false);

  // Setup keyboard shortcut - only works when dialog is closed
  useCommandShortcutDefault(() => setOpen(true), !open);

  return (
    <>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">Playground</p>
          <h1 className="text-3xl font-semibold tracking-tight">Base UI</h1>
          <p className="text-sm text-muted-foreground">
            Open the palette to verify search, selection, and shortcuts.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors"
            >
              <CommandIcon className="w-4 h-4" />
              <span>Open Command Palette</span>
              <kbd className="ml-2 px-2 py-0.5 text-xs bg-primary/20 rounded font-mono">⌘K</kbd>
            </button>
            <Link
              to="/radix"
              className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1"
            >
              Radix UI Demo <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        className="bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden"
        overlayClassName="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        contentClassName="fixed inset-x-0 top-1/3 z-50 mx-auto w-full max-w-md rounded-xl! translate-y-0 overflow-hidden border border-border bg-popover p-0 shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
      >
        <div className="sr-only">
          <h2>Command Palette</h2>
          <p>Search for a command to run...</p>
        </div>
        <div data-slot="command-input-wrapper" className="p-1 pb-0">
          <div
            data-slot="input-group"
            className="bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! flex items-center gap-2 border px-2 *:data-[slot=input-group-addon]:pl-2!"
          >
            <span data-slot="input-group-addon">
              <SearchIcon className="size-4 shrink-0 opacity-50" />
            </span>
            <Command.Input
              placeholder="Type a command or search..."
              className="w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>
        <Command.List className="no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto">
          <Command.Loading className="py-6 text-center text-sm text-muted-foreground" />
          <Command.Empty className="py-6 text-center text-sm">
            <div className="flex flex-col items-center gap-2 py-8">
              <CommandIcon className="w-8 h-8 text-muted-foreground" />
              <p className="text-muted-foreground">No results found</p>
            </div>
          </Command.Empty>

          <Command.Group
            heading="Actions"
            className="text-foreground overflow-hidden p-1 [&_[cmd-group-heading]]:text-muted-foreground [&_[cmd-group-heading]]:px-2 [&_[cmd-group-heading]]:py-1.5 [&_[cmd-group-heading]]:text-xs [&_[cmd-group-heading]]:font-medium"
          >
            {actions.slice(0, 3).map((action) => (
              <Command.Item
                key={action.value}
                value={action.value}
                keywords={action.keywords}
                onSelect={() => {
                  console.log(`Selected: ${action.label}`);
                  setOpen(false);
                }}
                icon={<action.icon className="h-4 w-4" />}
                shortcut={action.shortcut}
                className="data-selected:bg-muted data-selected:text-foreground data-selected:[&_svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0"
              >
                {action.label}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Separator className="bg-border -mx-1 h-px w-auto" />

          <Command.Group
            heading="Create New"
            className="text-foreground overflow-hidden p-1 [&_[cmd-group-heading]]:text-muted-foreground [&_[cmd-group-heading]]:px-2 [&_[cmd-group-heading]]:py-1.5 [&_[cmd-group-heading]]:text-xs [&_[cmd-group-heading]]:font-medium"
          >
            {actions.slice(3).map((action) => (
              <Command.Item
                key={action.value}
                value={action.value}
                keywords={action.keywords}
                onSelect={() => {
                  console.log(`Selected: ${action.label}`);
                  setOpen(false);
                }}
                icon={<action.icon className="h-4 w-4" />}
                shortcut={action.shortcut}
                className="data-selected:bg-muted data-selected:text-foreground data-selected:[&_svg]:text-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0"
              >
                {action.label}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command.Dialog>
    </>
  );
}
