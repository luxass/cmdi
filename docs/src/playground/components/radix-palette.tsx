import { setBackground } from "@/lib/background";
import { Command, Dialog } from "@cmdi/radix";
import { useNavigate } from "@tanstack/react-router";
import { SearchIcon, CommandIcon, Copy, Home, Map, Palette } from "lucide-react";

export const RADIX_PALETTE_ID = "radix-playground";

interface RadixPaletteProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function RadixPalette({ open, setOpen }: RadixPaletteProps) {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    setOpen(false);
    void navigate({ to: path });
  };

  const handleCopyUrl = () => {
    void navigator.clipboard.writeText(window.location.href);
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed inset-x-0 top-1/3 z-50 mx-auto w-full max-w-md rounded-xl! translate-y-0 overflow-hidden border border-border bg-popover p-0 shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <Dialog.Description className="sr-only">
            Search for a command to run...
          </Dialog.Description>
          <Command
            palette={RADIX_PALETTE_ID}
            className="bg-popover text-popover-foreground rounded-xl! p-1 flex size-full flex-col overflow-hidden"
          >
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
                heading="Navigation"
                className="text-foreground overflow-hidden p-1 **:[[cmd-group-heading]]:text-muted-foreground **:[[cmd-group-heading]]:px-2 **:[[cmd-group-heading]]:py-1.5 **:[[cmd-group-heading]]:text-xs **:[[cmd-group-heading]]:font-medium"
              >
                <Command.Item
                  value="go-home"
                  onSelect={() => handleNavigate("/")}
                  className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <Home className="w-4 h-4" />
                  <span className="flex-1">Go to Home</span>
                </Command.Item>
                <Command.Item
                  value="go-radix"
                  onSelect={() => handleNavigate("/radix/")}
                  className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <Map className="w-4 h-4" />
                  <span className="flex-1">Go to Radix Demo</span>
                </Command.Item>
                <Command.Item
                  value="go-base-ui"
                  onSelect={() => handleNavigate("/base-ui/")}
                  className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <Map className="w-4 h-4" />
                  <span className="flex-1">Go to Base UI Demo</span>
                </Command.Item>
              </Command.Group>

              <Command.Separator className="bg-border -mx-1 h-px w-auto" />

              <Command.Group
                heading="Utilities"
                className="text-foreground overflow-hidden p-1 **:[[cmd-group-heading]]:text-muted-foreground **:[[cmd-group-heading]]:px-2 **:[[cmd-group-heading]]:py-1.5 **:[[cmd-group-heading]]:text-xs **:[[cmd-group-heading]]:font-medium"
              >
                <Command.Item
                  value="copy-url"
                  onSelect={handleCopyUrl}
                  className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <Copy className="w-4 h-4" />
                  <span className="flex-1">Copy Page URL</span>
                </Command.Item>
                <Command.Item
                  value="set-background-blue"
                  onSelect={() => {
                    setBackground("blue");
                    setOpen(false);
                  }}
                  className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  <Palette className="w-4 h-4 text-blue-500" />
                  <span className="flex-1">Set Background Blue</span>
                </Command.Item>
              </Command.Group>

              <Command.Actions />
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
