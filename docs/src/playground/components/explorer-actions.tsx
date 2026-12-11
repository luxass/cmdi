import { BASE_UI_PALETTE_ID } from "@/components/base-ui-palette";
import { RADIX_PALETTE_ID } from "@/components/radix-palette";
import { useCommandActions as useBaseUiCommandActions } from "@cmdi/base-ui";
import { useCommandActions as useRadixCommandActions } from "@cmdi/radix";

function jumpToHowItWorks() {
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  window.requestAnimationFrame(() => {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/**
 * Adds the Explorer page's own command to the Radix UI palette while the page is open. It renders
 * nothing: the palette lives in another island, and the actions registry is shared, so a
 * component anywhere on the page can add commands to it.
 */
export function RadixExplorerActions() {
  useRadixCommandActions(RADIX_PALETTE_ID, [
    {
      value: "Jump to How It Works",
      keywords: ["explain", "guide", "details", "radix"],
      onSelect: jumpToHowItWorks,
    },
  ]);

  return null;
}

/** The same for the Base UI palette. */
export function BaseUiExplorerActions() {
  useBaseUiCommandActions(BASE_UI_PALETTE_ID, [
    {
      value: "Jump to How It Works",
      keywords: ["explain", "guide", "details", "base ui"],
      onSelect: jumpToHowItWorks,
    },
  ]);

  return null;
}
