import * as React from "react";

import { GroupContext } from "./components";
import { useCommandState, useStore } from "./context";
import { setVirtualOrder } from "./order";
import type { CommandAction } from "./types";

interface VirtualActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  actions: CommandAction[];
  itemHeight?: number;
  overscan?: number;
}

interface VirtualRows {
  actions: CommandAction[];
  rows: Map<string, CommandAction>;
  nextId: number;
}

/** Preserve identity across removals without putting labels in DOM ids. */
function reconcileRows(
  prefix: string,
  actions: CommandAction[],
  previous?: VirtualRows,
): VirtualRows {
  let priorIds: Map<string, string> | undefined;
  if (previous) {
    priorIds = new Map();
    for (const [id, action] of previous.rows) {
      priorIds.set(action.id ?? action.value, id);
    }
  }

  let nextId = previous?.nextId ?? 0;
  const rows = new Map<string, CommandAction>();
  for (const action of actions) {
    const key = action.id ?? action.value;
    const id = priorIds?.get(key) ?? `${prefix}-${nextId++}`;
    priorIds?.delete(key);
    rows.set(id, action);
  }
  return { actions, rows, nextId };
}

/** Register the data, not the mounted rows. Scrolling must never change the search results. */
function useVirtualActions(actions: CommandAction[]) {
  const store = useStore();
  const prefix = React.useId();
  const groupId = React.useContext(GroupContext) ?? prefix;
  const [snapshot, setSnapshot] = React.useState(() => reconcileRows(prefix, actions));
  if (snapshot.actions !== actions) {
    setSnapshot(reconcileRows(prefix, actions, snapshot));
  }
  const { rows } = snapshot;
  const registered = React.useRef(new Map<string, CommandAction>());

  React.useEffect(() => {
    store.beginRegistrationBatch();
    try {
      // Existing entries retain their position in the store's map. Only reinsert the
      // suffix after the first insertion or move, so metadata edits leave order alone.
      const next = rows.keys();
      let reordered = false;
      for (const id of registered.current.keys()) {
        if (!rows.has(id)) {
          store.unregisterItem(id);
          continue;
        }
        reordered ||= next.next().value !== id;
        if (reordered) store.unregisterItem(id);
      }
      for (const [id, { value, disabled, keywords }] of rows) {
        store.registerItem(id, { id, value, disabled, keywords, groupId });
      }
      registered.current = rows;
    } finally {
      store.endRegistrationBatch();
    }
  }, [store, groupId, rows]);

  React.useEffect(
    () => () => {
      store.beginRegistrationBatch();
      try {
        for (const id of registered.current.keys()) store.unregisterItem(id);
        registered.current = new Map();
      } finally {
        store.endRegistrationBatch();
      }
    },
    [store],
  );

  return rows;
}

/** Measure relative to the list, including any groups or static items above the block. */
function useVirtualWindow(
  block: React.RefObject<HTMLDivElement | null>,
  height: number,
  ids: string[],
) {
  const [range, setRange] = React.useState({ start: 0, end: 1 });
  React.useLayoutEffect(() => {
    const node = block.current;
    const list = node?.closest<HTMLElement>("[cmd-list]");
    if (!node || !list) return undefined;

    const measure = () => {
      const top =
        list.getBoundingClientRect().top + list.clientTop - node.getBoundingClientRect().top;
      const start = Math.floor(top / height);
      const end = Math.ceil((top + list.clientHeight) / height);
      setRange((previous) =>
        previous.start === start && previous.end === end ? previous : { start, end },
      );
    };

    measure();
    // The parent list can reorder groups in its layout effect after this one.
    const frame = requestAnimationFrame(measure);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(list);
    observer?.observe(node);
    // A heading or another block can resize and move this window without changing
    // either the viewport height or the virtual block's own height.
    if (observer) {
      for (let child: Element | null = node; child && child !== list; child = child.parentElement) {
        for (
          let sibling = child.previousElementSibling;
          sibling;
          sibling = sibling.previousElementSibling
        ) {
          observer.observe(sibling);
        }
      }
    }
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [block, height, ids]);
  return range;
}

export const VirtualActions = React.forwardRef<HTMLDivElement, VirtualActionsProps>(
  function VirtualActions({ actions, itemHeight = 32, overscan = 4, style, ...props }, ref) {
    const store = useStore();
    const block = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => block.current as HTMLDivElement, []);
    const rows = useVirtualActions(actions);
    const filteredIds = useCommandState((state) => state.filteredIds);
    const selectedId = useCommandState((state) => state.selectedId);
    const { ids, positions } = React.useMemo(() => {
      const ids: string[] = [];
      const positions: number[] = [];
      filteredIds.forEach((id, index) => {
        if (rows.has(id)) {
          ids.push(id);
          positions.push(index + 1);
        }
      });
      return { ids, positions };
    }, [filteredIds, rows]);

    const height = Number.isFinite(itemHeight) && itemHeight > 0 ? itemHeight : 32;
    const buffer = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 4;
    const range = useVirtualWindow(block, height, ids);
    React.useLayoutEffect(() => {
      if (block.current) setVirtualOrder(block.current, ids);
    }, [ids]);

    // The list's subscription can fire before an offscreen option has mounted.
    // Metadata updates must not pull the viewport back to an unchanged selection.
    const search = useCommandState((state) => state.search);
    const lastSelection = React.useRef<{ id: string | null; search: string }>({ id: null, search });
    React.useLayoutEffect(() => {
      if (lastSelection.current.id === selectedId && lastSelection.current.search === search)
        return;
      lastSelection.current = { id: selectedId, search };
      if (selectedId && rows.has(selectedId)) {
        document.getElementById(selectedId)?.scrollIntoView({ block: "nearest" });
      }
    }, [selectedId, search, rows]);

    const start = Math.max(0, range.start - buffer);
    const end = Math.min(ids.length, range.end + buffer);
    const indexes: number[] = [];
    for (let index = start; index < end; index++) indexes.push(index);
    // Keep aria-activedescendant valid even if the user scrolls away from the selection.
    const selected = React.useMemo(
      () => (selectedId ? ids.indexOf(selectedId) : -1),
      [ids, selectedId],
    );
    if (selected >= 0 && selected < start) indexes.unshift(selected);
    else if (selected >= 0 && selected >= end) indexes.push(selected);

    return (
      <div
        {...props}
        ref={block}
        cmd-actions=""
        cmd-virtual-actions=""
        hidden={!ids.length}
        style={{ ...style, position: "relative", height: ids.length * height }}
      >
        {indexes.map((index) => {
          const id = ids[index];
          const action = rows.get(id);
          if (!action) return null;
          const active = selectedId === id;
          return (
            <div
              key={id}
              id={id}
              cmd-item=""
              cmd-virtual-item=""
              role="option"
              aria-posinset={positions[index]}
              aria-setsize={filteredIds.length}
              aria-disabled={Boolean(action.disabled)}
              aria-selected={active}
              data-selected={active}
              data-disabled={action.disabled}
              data-visible="true"
              data-value={action.value}
              style={{
                position: "absolute",
                top: index * height,
                insetInline: 0,
                height,
                boxSizing: "border-box",
              }}
              onPointerMove={() => {
                if (!action.disabled && !store.getConfig().disablePointerSelection)
                  store.selectItem(id, false);
              }}
              onClick={() => {
                if (action.disabled) return;
                store.selectItem(id);
                action.onSelect();
              }}
            >
              {action.value}
            </div>
          );
        })}
      </div>
    );
  },
);
