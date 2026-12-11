/**
 * The background tint that the palettes' "Set Background ..." commands choose. It is saved, so it
 * stays after navigation and refreshes. PlaygroundLayout.astro applies the saved tint on every page
 * with an inline script that uses the same storage key and classes.
 */
export const BACKGROUND_STORAGE_KEY = "playground-bg-color";

export type BackgroundColor = "blue" | "green" | "pink" | "purple" | null;

export const BACKGROUND_CLASSES: Record<NonNullable<BackgroundColor>, string> = {
  blue: "bg-blue-500/10",
  green: "bg-green-500/10",
  pink: "bg-pink-500/10",
  purple: "bg-purple-500/10",
};

export function setBackground(color: BackgroundColor): void {
  const body = document.body;

  for (const backgroundClass of Object.values(BACKGROUND_CLASSES)) {
    body.classList.remove(backgroundClass);
  }

  if (color && BACKGROUND_CLASSES[color]) {
    body.classList.add(BACKGROUND_CLASSES[color]);
    localStorage.setItem(BACKGROUND_STORAGE_KEY, color);
  } else {
    localStorage.removeItem(BACKGROUND_STORAGE_KEY);
  }
}
