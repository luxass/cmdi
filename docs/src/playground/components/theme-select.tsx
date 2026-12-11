import { Laptop, Moon, Sun } from "lucide-react";
import React from "react";

type ThemeChoice = "auto" | "dark" | "light";

/**
 * The key the docs site (Starlight) saves the light or dark choice under. The playground uses the
 * same key, so a choice made on either side applies to both.
 */
const THEME_STORAGE_KEY = "starlight-theme";

const LIGHT_SCHEME_QUERY = "(prefers-color-scheme: light)";

function readSavedChoice(): ThemeChoice {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "dark" || saved === "light" ? saved : "auto";
}

function applyChoice(choice: ThemeChoice) {
  const systemTheme = matchMedia(LIGHT_SCHEME_QUERY).matches ? "light" : "dark";
  document.documentElement.dataset.theme = choice === "auto" ? systemTheme : choice;
}

/** Auto, Dark or Light, like the theme select in the docs header. */
export function ThemeSelect() {
  const [choice, setChoice] = React.useState<ThemeChoice>(readSavedChoice);

  React.useEffect(() => {
    applyChoice(choice);

    if (choice !== "auto") {
      return undefined;
    }

    // Follow the system setting while it changes.
    const query = matchMedia(LIGHT_SCHEME_QUERY);
    const followSystem = () => applyChoice("auto");
    query.addEventListener("change", followSystem);
    return () => {
      query.removeEventListener("change", followSystem);
    };
  }, [choice]);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = event.target.value as ThemeChoice;
    // Starlight saves an empty string for the automatic choice.
    localStorage.setItem(THEME_STORAGE_KEY, next === "auto" ? "" : next);
    setChoice(next);
  };

  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Laptop;

  return (
    <label className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
      <Icon className="size-4" aria-hidden="true" />
      <span className="sr-only">Theme</span>
      <select
        value={choice}
        onChange={handleChange}
        data-testid="theme-select"
        className="cursor-pointer appearance-none bg-transparent text-sm outline-none"
      >
        <option value="auto">Auto</option>
        <option value="dark">Dark</option>
        <option value="light">Light</option>
      </select>
    </label>
  );
}
