import { Command } from "@cmdi/base-ui";
import {
  SearchIcon,
  CommandIcon,
  Copy,
  ClipboardPaste,
  Settings,
  User,
  Home,
  Map,
  Palette,
  Sparkles,
  Shuffle,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { setBackground } from "@/lib/background";
import { triggerConfetti } from "@/lib/confetti";
import { funFacts } from "@/lib/fun-facts";

export const BASE_UI_PALETTE_ID = "base-ui-playground";

interface BaseUIPaletteProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function BaseUIPalette({ open, setOpen }: BaseUIPaletteProps) {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    setOpen(false);
    navigate({ to: path });
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setOpen(false);
  };

  const handleRandomColor = () => {
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181', '#aa96da'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    alert(`Random color: ${randomColor}`);
    setOpen(false);
  };

  const handleRandomFunFact = () => {
    const randomFact = funFacts[Math.floor(Math.random() * funFacts.length)];
    alert(randomFact);
    setOpen(false);
  };

  return (
    <Command.Dialog
      palette={BASE_UI_PALETTE_ID}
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
          heading="Navigation"
          className="text-foreground overflow-hidden p-1 **:[[cmd-group-heading]]:text-muted-foreground **:[[cmd-group-heading]]:px-2 **:[[cmd-group-heading]]:py-1.5 **:[[cmd-group-heading]]:text-xs **:[[cmd-group-heading]]:font-medium"
        >
          <Command.Item
            value="go-home"
            onSelect={() => handleNavigate('/')}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Home className="w-4 h-4" />
            <span className="flex-1">Go to Home</span>
          </Command.Item>
          <Command.Item
            value="go-radix"
            onSelect={() => handleNavigate('/radix')}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Map className="w-4 h-4" />
            <span className="flex-1">Go to Radix Demo</span>
          </Command.Item>
          <Command.Item
            value="go-base-ui"
            onSelect={() => handleNavigate('/base-ui')}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Map className="w-4 h-4" />
            <span className="flex-1">Go to Base UI Demo</span>
          </Command.Item>
        </Command.Group>

        <Command.Separator className="bg-border -mx-1 h-px w-auto" />

        <Command.Group
          heading="Background"
          className="text-foreground overflow-hidden p-1 **:[[cmd-group-heading]]:text-muted-foreground **:[[cmd-group-heading]]:px-2 **:[[cmd-group-heading]]:py-1.5 **:[[cmd-group-heading]]:text-xs **:[[cmd-group-heading]]:font-medium"
        >
          <Command.Item
            value="bg-blue"
            onSelect={() => { setBackground('blue'); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Palette className="w-4 h-4 text-blue-500" />
            <span className="flex-1">Set Background Blue</span>
          </Command.Item>
          <Command.Item
            value="bg-green"
            onSelect={() => { setBackground('green'); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Palette className="w-4 h-4 text-green-500" />
            <span className="flex-1">Set Background Green</span>
          </Command.Item>
          <Command.Item
            value="bg-pink"
            onSelect={() => { setBackground('pink'); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Palette className="w-4 h-4 text-pink-500" />
            <span className="flex-1">Set Background Pink</span>
          </Command.Item>
          <Command.Item
            value="bg-purple"
            onSelect={() => { setBackground('purple'); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Palette className="w-4 h-4 text-purple-500" />
            <span className="flex-1">Set Background Purple</span>
          </Command.Item>
          <Command.Item
            value="bg-reset"
            onSelect={() => { setBackground(null); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="flex-1">Reset Background</span>
          </Command.Item>
        </Command.Group>

        <Command.Separator className="bg-border -mx-1 h-px w-auto" />

        <Command.Group
          heading="Fun"
          className="text-foreground overflow-hidden p-1 **:[[cmd-group-heading]]:text-muted-foreground **:[[cmd-group-heading]]:px-2 **:[[cmd-group-heading]]:py-1.5 **:[[cmd-group-heading]]:text-xs **:[[cmd-group-heading]]:font-medium"
        >
          <Command.Item
            value="confetti"
            onSelect={() => { triggerConfetti(); setOpen(false); }}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Sparkles className="w-4 h-4" />
            <span className="flex-1">Trigger Confetti</span>
          </Command.Item>
          <Command.Item
            value="random-color"
            onSelect={handleRandomColor}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Shuffle className="w-4 h-4" />
            <span className="flex-1">Random Color</span>
          </Command.Item>
          <Command.Item
            value="random-fun-fact"
            onSelect={handleRandomFunFact}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Sparkles className="w-4 h-4" />
            <span className="flex-1">Random Fun Fact</span>
          </Command.Item>
        </Command.Group>

        <Command.Separator className="bg-border -mx-1 h-px w-auto" />

        <Command.Group
          heading="Actions"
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
            value="copy"
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Copy className="w-4 h-4" />
            <span className="flex-1">Copy</span>
            <kbd className="ml-auto text-xs text-muted-foreground">⌘C</kbd>
          </Command.Item>
          <Command.Item
            value="paste"
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <ClipboardPaste className="w-4 h-4" />
            <span className="flex-1">Paste</span>
            <kbd className="ml-auto text-xs text-muted-foreground">⌘V</kbd>
          </Command.Item>
          <Command.Item
            value="settings"
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <Settings className="w-4 h-4" />
            <span className="flex-1">Settings</span>
            <kbd className="ml-auto text-xs text-muted-foreground">⌘,</kbd>
          </Command.Item>
          <Command.Item
            value="profile"
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
          >
            <User className="w-4 h-4" />
            <span className="flex-1">Profile</span>
          </Command.Item>
        </Command.Group>

        <Command.Actions />

      </Command.List>
    </Command.Dialog>
  )
}
