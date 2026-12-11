import { WorkspacePalette } from "@/components/workspace-palette";
import { usePaletteShortcut } from "@/hooks/use-palette-shortcut";
import { CommandIcon } from "lucide-react";
import React from "react";

/**
 * The Workspace palette, its "Open Command Palette" button and the ⌘K shortcut. The Workspace
 * layout mounts it once and keeps it across page changes. Pages never render the palette or
 * receive it as a prop; they add their commands with `useCommandActions`.
 */
export function WorkspacePaletteLauncher() {
  const [open, setOpen] = React.useState(false);
  const [openedAt, setOpenedAt] = React.useState(0);

  const openPalette = React.useCallback(() => {
    setOpenedAt(performance.now());
    setOpen(true);
  }, []);

  usePaletteShortcut(openPalette, !open);

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors cursor-pointer"
      >
        <CommandIcon className="w-4 h-4" />
        <span>Open Command Palette</span>
        <kbd className="ml-2 px-2 py-0.5 text-xs bg-primary/20 rounded font-mono">⌘K</kbd>
      </button>
      <WorkspacePalette open={open} setOpen={setOpen} openedAt={openedAt} />
    </>
  );
}
