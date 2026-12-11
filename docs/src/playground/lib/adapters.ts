import { BASE_UI_PALETTE_ID } from "@/components/base-ui-palette";
import { RADIX_PALETTE_ID } from "@/components/radix-palette";

/** The two adapter demos, which share their layout and pages. */
export type Adapter = "radix" | "base-ui";

export const ADAPTERS: Record<
  Adapter,
  { name: string; path: string; paletteId: string; other: Adapter }
> = {
  radix: { name: "Radix UI", path: "/radix/", paletteId: RADIX_PALETTE_ID, other: "base-ui" },
  "base-ui": { name: "Base UI", path: "/base-ui/", paletteId: BASE_UI_PALETTE_ID, other: "radix" },
};
