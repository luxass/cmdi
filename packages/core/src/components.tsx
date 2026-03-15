import * as React from "react";
import {
  CommandProvider,
  useCommandItem,
  useCommandState,
  useStore,
} from "./context";
import { createCommandStore } from "./store";
import type { CommandStoreOptions } from "./types";

const GroupContext = React.createContext<string | null>(null);

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function extractItemText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }

  if (!(node instanceof HTMLElement)) {
    return "";
  }

  const slot = node.dataset.slot;
  if (
    slot === "command-shortcut" ||
    slot === "shortcut" ||
    slot === "icon" ||
    node.tagName === "KBD" ||
    node.tagName === "SVG"
  ) {
    return "";
  }

  return Array.from(node.childNodes)
    .map(extractItemText)
    .join(" ");
}

function useManagedCommandStore({
  value,
  defaultValue,
  filter,
  shouldFilter,
  loop,
  onValueChange,
  disablePointerSelection,
}: Pick<
  CommandProps,
  "value" | "defaultValue" | "filter" | "shouldFilter" | "loop" | "onValueChange" | "disablePointerSelection"
>) {
  const [store] = React.useState(() =>
    createCommandStore({
      initialValue: value ?? defaultValue,
      value,
      filter,
      shouldFilter,
      loop,
      onValueChange,
      disablePointerSelection,
    }),
  );

  React.useEffect(() => {
    store.configure({ value, filter, shouldFilter, loop, onValueChange, disablePointerSelection });
  }, [disablePointerSelection, filter, loop, onValueChange, shouldFilter, store, value]);

  return store;
}

export interface CommandProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "value" | "defaultValue" | "onValueChange">,
    Omit<CommandStoreOptions, "initialSearch" | "initialValue"> {
  children: React.ReactNode;
  defaultValue?: string;
  label?: string;
  palette?: string;
}

export const CommandRoot = React.forwardRef<HTMLDivElement, CommandProps>(function CommandRoot(
  {
    children,
    className,
    palette,
    value,
    defaultValue,
    filter,
    shouldFilter,
    loop,
    onValueChange,
    disablePointerSelection,
    label,
    ...props
  },
  ref,
) {
  const store = useManagedCommandStore({
    value,
    defaultValue,
    filter,
    shouldFilter,
    loop,
    onValueChange,
    disablePointerSelection,
  });

  return (
    <CommandProvider store={store} palette={palette ?? null}>
      <div
        ref={ref}
        cmd-root=""
        className={className}
        aria-label={label}
        {...props}
      >
        {children}
      </div>
    </CommandProvider>
  );
});

export interface CommandInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  function CommandInput(
    { className, onKeyDown, onChange, onValueChange, value, defaultValue, ...props },
    ref,
  ) {
    const store = useStore();
    const search = useCommandState((state) => state.search);
    const isControlled = value !== undefined;

    React.useEffect(() => {
      if (isControlled) {
        store.setSearch(value ?? "");
      }
    }, [isControlled, store, value]);

    React.useEffect(() => {
      if (!isControlled && typeof defaultValue === "string" && search === "") {
        store.setSearch(defaultValue);
      }
    }, [defaultValue, isControlled, search, store]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        store.selectNext();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        store.selectPrev();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const { selectedId } = store.getState();
        if (selectedId) {
          document.getElementById(selectedId)?.click();
        }
      }

      onKeyDown?.(event);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value;

      if (!isControlled) {
        store.setSearch(nextValue);
      }

      onValueChange?.(nextValue);
      onChange?.(event);
    };

    return (
      <input
        {...props}
        ref={ref}
        cmd-input=""
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        className={className}
        value={isControlled ? value : search}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    );
  },
);

export interface CommandListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CommandList = React.forwardRef<HTMLDivElement, CommandListProps>(function CommandList(
  { children, className, ...props },
  ref,
) {
  const store = useStore();
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let lastSelectedId: string | null = null;

    return store.subscribe(() => {
      const { selectedId } = store.getState();
      if (selectedId === lastSelectedId) {
        return;
      }

      lastSelectedId = selectedId;

      if (!selectedId || !listRef.current) {
        return;
      }

      const element = document.getElementById(selectedId);
      if (element && listRef.current.contains(element)) {
        element.scrollIntoView({ block: "nearest" });
      }
    });
  }, [store]);

  return (
    <div
      {...props}
      ref={(node) => {
        listRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      }}
      cmd-list=""
      className={className}
      role="listbox"
    >
      {children}
    </div>
  );
});

export interface CommandItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  children?: React.ReactNode;
  value?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
  forceMount?: boolean;
}

export const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(function CommandItem(
  {
    children,
    value,
    keywords,
    disabled,
    onSelect,
    className,
    forceMount,
    onClick,
    onPointerMove,
    ...props
  },
  ref,
) {
  const groupId = React.useContext(GroupContext);
  const localRef = React.useRef<HTMLDivElement>(null);
  const [resolvedValue, setResolvedValue] = React.useState(value);
  const { id, isSelected, isVisible } = useCommandItem(resolvedValue, keywords, disabled, groupId ?? undefined);
  const store = useStore();

  React.useEffect(() => {
    if (value) {
      setResolvedValue(value);
      return;
    }

    const node = localRef.current;
    if (!node) {
      return;
    }

    const inferredValue = normalizeText(extractItemText(node));
    if (inferredValue && inferredValue !== resolvedValue) {
      setResolvedValue(inferredValue);
    }
  }, [children, resolvedValue, value]);

  if (!isVisible && !forceMount) {
    return null;
  }

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!disabled && resolvedValue) {
      store.selectItem(id);
      onSelect?.(resolvedValue);
    }

    onClick?.(event);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!disabled && !store.getConfig().disablePointerSelection) {
      store.selectItem(id, false);
    }

    onPointerMove?.(event);
  };

  return (
    <div
      {...props}
      ref={(node) => {
        localRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      }}
      cmd-item=""
      className={className}
      role="option"
      aria-disabled={Boolean(disabled)}
      aria-selected={Boolean(isSelected)}
      data-selected={isSelected}
      data-disabled={disabled}
      data-visible={isVisible}
      data-value={resolvedValue}
      id={id}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
    >
      {children ?? resolvedValue}
    </div>
  );
});

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  heading?: React.ReactNode;
  forceMount?: boolean;
  value?: string;
}

export const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(function CommandGroup(
  { children, heading, className, forceMount, value, ...props },
  ref,
) {
  const groupId = React.useId();
  const isVisible = useCommandState((state) => {
    for (const item of state.items.values()) {
      if (item.groupId === groupId && state.filteredIds.includes(item.id)) {
        return true;
      }
    }

    return false;
  });

  const hidden = !forceMount && !isVisible;

  return (
    <GroupContext.Provider value={groupId}>
      <div
        {...props}
        ref={ref}
        cmd-group=""
        className={className}
        data-force-mount={forceMount}
        data-value={value}
        hidden={hidden}
        role="group"
      >
        {heading ? <div cmd-group-heading="">{heading}</div> : null}
        <div cmd-group-items="">{children}</div>
      </div>
    </GroupContext.Provider>
  );
});

export interface CommandEmptyProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export const CommandEmpty = React.forwardRef<HTMLDivElement, CommandEmptyProps>(
  function CommandEmpty({ children = "No results found.", className, ...props }, ref) {
    const filteredLength = useCommandState((state) => state.filteredIds.length);

    if (filteredLength > 0) {
      return null;
    }

    return (
      <div
        {...props}
        ref={ref}
        cmd-empty=""
        className={className}
        role="presentation"
      >
        {children}
      </div>
    );
  },
);

export interface CommandSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  alwaysRender?: boolean;
}

export const CommandSeparator = React.forwardRef<HTMLDivElement, CommandSeparatorProps>(
  function CommandSeparator({ className, alwaysRender, ...props }, ref) {
    const search = useCommandState((state) => state.search);

    if (search && !alwaysRender) {
      return null;
    }

    return (
      <div
        {...props}
        ref={ref}
        cmd-separator=""
        className={className}
        role="separator"
      />
    );
  },
);

export interface CommandLoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  progress?: number;
  label?: string;
}

export const CommandLoading = React.forwardRef<HTMLDivElement, CommandLoadingProps>(
  function CommandLoading({ children, className, progress, label = "Loading...", ...props }, ref) {
    const loading = useCommandState((state) => state.loading);

    if (!loading && progress === undefined) {
      return null;
    }

    return (
      <div
        {...props}
        ref={ref}
        cmd-loading=""
        className={className}
        role="progressbar"
        aria-busy="true"
        aria-label={label}
        aria-valuenow={progress}
        aria-valuemin={progress !== undefined ? 0 : undefined}
        aria-valuemax={progress !== undefined ? 100 : undefined}
      >
        {children}
      </div>
    );
  },
);
