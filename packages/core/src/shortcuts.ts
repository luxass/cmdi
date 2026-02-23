import { useEffect, useCallback } from "react";
import type { UseCommandShortcutOptions } from "./types";

export function useCommandShortcut(callback: () => void, options: UseCommandShortcutOptions) {
  const {
    key,
    ctrlKey = false,
    metaKey = false,
    shiftKey = false,
    altKey = false,
    preventDefault = true,
    stopPropagation = false,
    enabled = true,
  } = options;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      const keyMatches = event.key.toLowerCase() === key.toLowerCase();
      const ctrlMatches = ctrlKey === event.ctrlKey;
      const metaMatches = metaKey === event.metaKey;
      const shiftMatches = shiftKey === event.shiftKey;
      const altMatches = altKey === event.altKey;

      if (keyMatches && ctrlMatches && metaMatches && shiftMatches && altMatches) {
        if (preventDefault) {
          event.preventDefault();
        }
        if (stopPropagation) {
          event.stopPropagation();
        }
        callback();
      }
    },
    [callback, key, ctrlKey, metaKey, shiftKey, altKey, preventDefault, stopPropagation, enabled],
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown, enabled]);
}

export function useCommandShortcutDefault(callback: () => void, enabled = true) {
  useCommandShortcut(callback, {
    key: "k",
    metaKey: true,
    preventDefault: true,
    enabled,
  });

  // Also support Ctrl+K for Windows/Linux
  useCommandShortcut(callback, {
    key: "k",
    ctrlKey: true,
    preventDefault: true,
    enabled,
  });
}
