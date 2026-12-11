import { BaseUIPalette } from "@/components/base-ui-palette";
import { RadixPalette } from "@/components/radix-palette";
import { usePaletteShortcut } from "@/hooks/use-palette-shortcut";
import type { Adapter } from "@/lib/adapters";
import { CommandIcon } from "lucide-react";
import React from "react";

/**
 * The "Open Command Palette" button of an adapter demo, with the palette it opens and the ⌘K
 * shortcut. The adapter layout mounts it once, so every page of the demo shares one palette.
 */
export function PaletteLauncher({ adapter }: { adapter: Adapter }) {
  const [open, setOpen] = React.useState(false);
  const openPalette = React.useCallback(() => {
    setOpen(true);
  }, []);

  usePaletteShortcut(openPalette, !open);

  const Palette = adapter === "radix" ? RadixPalette : BaseUIPalette;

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
      <Palette open={open} setOpen={setOpen} />
    </>
  );
}
