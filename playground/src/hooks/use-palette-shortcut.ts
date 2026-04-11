import React from "react";

export function usePaletteShortcut(callback: () => void, enabled = true) {
  React.useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const isMetaK = event.metaKey && key === "k";
      const isCtrlK = event.ctrlKey && key === "k";

      if (!isMetaK && !isCtrlK) {
        return;
      }

      event.preventDefault();
      callback();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [callback, enabled]);
}
