import * as React from "react";

import {
  CommandProvider,
  RegistrationBatchEnd,
  RegistrationBatchStart,
  hasVisibleGroup,
  useCommandItem,
  useCommandListId,
  useCommandState,
  useStore,
} from "./context";
import type { WrittenBlockOrder } from "./order";
import {
  applyBlockOrderByBestItem,
  applyItemOrder,
  getListOrder,
  recordWrittenBlockOrder,
  restoreWrittenBlockOrder,
} from "./order";
import { createCommandStore } from "./store";
import type { CommandStore, CommandStoreOptions } from "./types";

/**
 * Id of the block an item belongs to: a `Command.Group`, or a `Command.Actions` block that is not
 * inside a group. The block uses it to hide itself while none of its items match the search.
 */
export const GroupContext = React.createContext<string | null>(null);

/** Lets mounted actions request an order check when React moves existing rows. */
export const ListOrderContext = React.createContext<(() => void) | null>(null);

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

  // Walk siblings directly rather than allocating two arrays for every label.
  let text = "";
  for (let child = node.firstChild; child; child = child.nextSibling) {
    const part = extractItemText(child);
    if (part) {
      text = text ? text + " " + part : part;
    }
  }
  return text;
}

/** True while results are shown best match first instead of in the order they were written. */
function isRankingResults(store: CommandStore) {
  return store.getConfig().shouldFilter !== false && store.getState().search !== "";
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
  | "value"
  | "defaultValue"
  | "filter"
  | "shouldFilter"
  | "loop"
  | "onValueChange"
  | "disablePointerSelection"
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
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "value" | "defaultValue" | "onValueChange">,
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
      <div ref={ref} cmd-root="" className={className} aria-label={label} {...props}>
        <RegistrationBatchStart />
        {children}
        <RegistrationBatchEnd />
      </div>
    </CommandProvider>
  );
});

export interface CommandInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue"
> {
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
    const listId = useCommandListId();
    const search = useCommandState((state) => state.search);
    const selectedId = useCommandState((state) => state.selectedId);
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
        aria-controls={listId}
        aria-activedescendant={selectedId ?? undefined}
        className={className}
        value={isControlled ? value : search}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    );
  },
);

// Only mounted items in a partly virtual list need explicit set positions.
type ListPositions = ReturnType<typeof getListOrder>["positions"];
const ListPositionsContext = React.createContext<ListPositions>(null);

export interface CommandListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CommandList = React.forwardRef<HTMLDivElement, CommandListProps>(function CommandList(
  { children, className, ...props },
  ref,
) {
  const store = useStore();
  const listId = useCommandListId();
  const listRef = React.useRef<HTMLDivElement>(null);
  const [actionRevision, requestOrderCheck] = React.useReducer(
    (revision: number) => revision + 1,
    0,
  );
  const filteredIds = useCommandState((state) => state.filteredIds);
  const search = useCommandState((state) => state.search);

  const selectedId = useCommandState((state) => state.selectedId);
  const [positions, setPositions] = React.useState<ListPositions>(null);

  // Whether this list has moved its elements out of the order they were written in, and the
  // written order of groups and action blocks to go back to.
  const isReorderedRef = React.useRef(false);
  const writtenBlockOrderRef = React.useRef<WrittenBlockOrder>(new Map());

  const restoreWrittenOrder = React.useCallback(() => {
    const list = listRef.current;
    if (!list || !isReorderedRef.current) {
      return;
    }

    // Outside a search, filteredIds is the written order.
    applyItemOrder(list, store.getState().filteredIds);
    restoreWrittenBlockOrder(list, writtenBlockOrderRef.current);
    isReorderedRef.current = false;
  }, [store]);

  React.useEffect(() => {
    // A store listener runs before React renders the change. Restoring the written order here,
    // and not in an effect, means the items that come back when a search is cleared are inserted
    // next to siblings that are already in place.
    return store.subscribe(() => {
      if (!isRankingResults(store)) {
        restoreWrittenOrder();
      }
    });
  }, [restoreWrittenOrder, store]);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    if (isRankingResults(store)) {
      if (!isReorderedRef.current) {
        writtenBlockOrderRef.current = recordWrittenBlockOrder(list);
        isReorderedRef.current = true;
      }

      const rankedIds = store.getState().filteredIds;
      applyItemOrder(list, rankedIds);
      applyBlockOrderByBestItem(list, rankedIds);
    } else {
      restoreWrittenOrder();
    }

    // The DOM is now in the order the user sees. Arrow keys follow the store's order, so tell it.
    const order = getListOrder(list);
    store.syncOrder(order.ids);
    setPositions(order.positions);
  }, [actionRevision, filteredIds, restoreWrittenOrder, search, store]);

  // Offscreen selections mount during render. Scroll only after the list has
  // moved ranked blocks, not on unrelated registrations or metadata edits.
  React.useLayoutEffect(() => {
    if (!selectedId || store.getState().selectedId !== selectedId) return;
    const option = document.getElementById(selectedId);
    if (option && listRef.current?.contains(option)) {
      option.scrollIntoView({ block: "nearest" });
    }
  }, [selectedId, search, store]);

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
      id={listId}
      className={className}
      role="listbox"
    >
      <ListOrderContext.Provider value={requestOrderCheck}>
        <ListPositionsContext.Provider value={positions}>{children}</ListPositionsContext.Provider>
      </ListOrderContext.Provider>
    </div>
  );
});

export interface CommandItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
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
  const positions = React.useContext(ListPositionsContext);
  const localRef = React.useRef<HTMLDivElement>(null);
  const inferredValue = React.useRef<string | undefined>(undefined);

  // Read once during registration, not during render. Hidden items keep their last label
  // until they have a node again. A new set of children can change the label in place.
  const inferValue = React.useCallback(() => {
    const node = localRef.current;
    if (node) {
      const label = normalizeText(extractItemText(node));
      inferredValue.current = label || undefined;
      if (label) {
        node.dataset.value = label;
      } else {
        delete node.dataset.value;
      }
    }
    return inferredValue.current;
  }, [children, forceMount]);

  const { id, isSelected, isVisible } = useCommandItem(
    value,
    keywords,
    disabled,
    groupId ?? undefined,
    value ? undefined : inferValue,
  );
  const store = useStore();

  if (!isVisible && !forceMount) {
    return null;
  }

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const resolvedValue = value || inferredValue.current;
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
      aria-selected={isSelected}
      aria-posinset={positions?.mounted.get(id) ?? props["aria-posinset"]}
      aria-setsize={positions?.size ?? props["aria-setsize"]}
      data-selected={isSelected}
      data-disabled={disabled}
      data-visible={isVisible}
      data-value={value || undefined}
      id={id}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
    >
      {children ?? value}
    </div>
  );
});

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  heading?: React.ReactNode;
  forceMount?: boolean;
  value?: string;
}

export const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(
  function CommandGroup({ children, heading, className, forceMount, value, ...props }, ref) {
    const groupId = React.useId();
    const isVisible = useCommandState((state) => hasVisibleGroup(state, groupId));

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
          <div cmd-group-items="">
            <RegistrationBatchStart />
            {children}
            <RegistrationBatchEnd />
          </div>
        </div>
      </GroupContext.Provider>
    );
  },
);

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
      <div {...props} ref={ref} cmd-empty="" className={className} role="presentation">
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

    return <div {...props} ref={ref} cmd-separator="" className={className} role="separator" />;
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
