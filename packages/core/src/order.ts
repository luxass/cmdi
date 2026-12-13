/**
 * DOM ordering for `Command.List`.
 *
 * While a search is active the results are shown best match first. React cannot reorder elements
 * that the caller wrote in JSX, so the list moves the DOM nodes itself. Nodes only ever swap among
 * the positions that nodes of the same kind already occupy inside the same parent. Everything
 * else (separators, headings, the empty state) stays where React put it, which is what makes the
 * written order restorable once the search is cleared.
 */

// A virtual block owns its rows' positions. Treat the block as one DOM node, but
// expand its entire result list when synchronizing keyboard order with the store.
const ITEM_SELECTOR = "[cmd-item]:not([cmd-virtual-item])";
const ORDER_SELECTOR = `${ITEM_SELECTOR}, [cmd-virtual-actions]`;
const virtualOrders = new WeakMap<Element, string[]>();

export function setVirtualOrder(block: Element, ids: string[]) {
  virtualOrders.set(block, ids);
}

/** Elements whose direct children are ordered as a unit: a group's items, registered actions, the list. */
const ITEM_CONTAINER_SELECTOR = "[cmd-group-items], [cmd-actions], [cmd-list]";

/** Elements that are ordered as a whole by their best-ranked item. */
const BLOCK_SELECTOR = "[cmd-group], [cmd-actions]";

const UNRANKED = Number.MAX_SAFE_INTEGER;

/** Sorts by rank and keeps the current order for equal ranks. */
function sortByRank<T>(entries: T[], rankOf: (entry: T) => number) {
  if (entries.length < 2) return entries;
  const ranks = entries.map(rankOf);
  for (let index = 1; index < ranks.length; index++) {
    if (ranks[index] < ranks[index - 1]) {
      return entries
        .map((entry, position) => ({ entry, rank: ranks[position] }))
        .sort((left, right) => left.rank - right.rank)
        .map((ranked) => ranked.entry);
    }
  }
  return entries;
}

/**
 * Puts the nodes of `ordered` into the DOM positions that `current` occupies, in order. Both
 * arrays hold the same sibling nodes. Nothing else under the parent moves.
 */
function permuteInPlace(current: Element[], ordered: Element[]) {
  if (current.every((node, index) => node === ordered[index])) {
    return;
  }

  const markers = current.map((node, index) => {
    if (node === ordered[index]) return null;
    const marker = node.ownerDocument.createComment("");
    node.before(marker);
    return marker;
  });

  for (const [index, marker] of markers.entries()) {
    if (!marker) continue;
    const node = ordered[index];
    if (node) {
      marker.before(node);
    }
    marker.remove();
  }
}

/** The ancestor of `node` (or `node` itself) that is a direct child of `container`. */
function findDirectChild(container: Element, node: Element) {
  let current: Element | null = node;

  while (current && current.parentElement !== container) {
    current = current.parentElement;
  }

  return current;
}

/** Item ids in the order they appear in the list element. */
export function getItemIdsInDomOrder(list: Element): string[] {
  const ids: string[] = [];
  const items = list.querySelectorAll(ITEM_SELECTOR);
  for (let index = 0; index < items.length; index++) {
    const id = items[index]?.id;
    if (id) ids.push(id);
  }
  return ids;
}

/** Expand virtual blocks in place so navigation includes offscreen rows. */
export function getListOrder(list: Element) {
  if (!list.querySelector("[cmd-virtual-actions]")) {
    return { ids: getItemIdsInDomOrder(list), positions: null };
  }

  // Store positions only for ordinary options. Virtual blocks already know
  // their rows' positions, including those outside the mounted window.
  const mounted = new Map<string, number>();
  const ids: string[] = [];
  let size = 0;
  for (const element of list.querySelectorAll(ORDER_SELECTOR)) {
    const virtual = virtualOrders.get(element);
    if (virtual) {
      for (const id of virtual) ids.push(id);
      size += virtual.length;
    } else if (element.id) {
      ids.push(element.id);
      if (element.getAttribute("data-visible") !== "false") {
        size += 1;
        mounted.set(element.id, size);
      }
    }
  }
  return { ids, positions: mounted.size ? { mounted, size } : null };
}

/**
 * Reorders item elements so that, inside each container, they follow `orderedIds`. An item that
 * is wrapped in other elements moves together with its wrapper.
 */
export function applyItemOrder(list: Element, orderedIds: string[]) {
  const rankById = new Map<string, number>();
  for (const [index, id] of orderedIds.entries()) {
    rankById.set(id, index);
  }

  // Container -> the direct children that hold items, with the best rank found inside each.
  // querySelectorAll returns document order, so each inner map is in DOM order.
  const unitRanksByContainer = new Map<Element, Map<Element, number>>();

  for (const item of Array.from(list.querySelectorAll(ITEM_SELECTOR))) {
    const closestContainer = item.closest(ITEM_CONTAINER_SELECTOR);
    const container = closestContainer && list.contains(closestContainer) ? closestContainer : list;
    const unit = findDirectChild(container, item);

    if (!unit) {
      continue;
    }

    let unitRanks = unitRanksByContainer.get(container);
    if (!unitRanks) {
      unitRanks = new Map();
      unitRanksByContainer.set(container, unitRanks);
    }

    const rank = rankById.get(item.id) ?? UNRANKED;
    unitRanks.set(unit, Math.min(unitRanks.get(unit) ?? UNRANKED, rank));
  }

  for (const unitRanks of unitRanksByContainer.values()) {
    const units = Array.from(unitRanks.keys());
    permuteInPlace(
      units,
      sortByRank(units, (unit) => unitRanks.get(unit) ?? UNRANKED),
    );
  }
}

/** Reorders groups and action blocks among the positions they occupy inside their parent. */
function applyBlockOrder(list: Element, rankOf: (block: Element) => number) {
  const blocksByParent = new Map<Element, Element[]>();

  for (const block of Array.from(list.querySelectorAll(BLOCK_SELECTOR))) {
    const parent = block.parentElement;
    if (!parent) {
      continue;
    }

    const siblings = blocksByParent.get(parent);
    if (siblings) {
      siblings.push(block);
    } else {
      blocksByParent.set(parent, [block]);
    }
  }

  for (const blocks of blocksByParent.values()) {
    permuteInPlace(blocks, sortByRank(blocks, rankOf));
  }
}

/** Moves the group or action block that holds the best-ranked item to the front. */
export function applyBlockOrderByBestItem(list: Element, orderedIds: string[]) {
  const rankById = new Map<string, number>();
  for (const [index, id] of orderedIds.entries()) {
    rankById.set(id, index);
  }

  applyBlockOrder(list, (block) => {
    const first = virtualOrders.get(block)?.[0];
    let best = first ? (rankById.get(first) ?? UNRANKED) : UNRANKED;

    for (const item of block.querySelectorAll(ORDER_SELECTOR)) {
      const id = virtualOrders.get(item)?.[0] ?? item.id;
      best = Math.min(best, rankById.get(id) ?? UNRANKED);
    }

    return best;
  });
}

/** The written order of groups and action blocks. Record it before the first reorder. */
export type WrittenBlockOrder = Map<Element, number>;

export function recordWrittenBlockOrder(list: Element): WrittenBlockOrder {
  const order: WrittenBlockOrder = new Map();

  for (const [index, block] of Array.from(list.querySelectorAll(BLOCK_SELECTOR)).entries()) {
    order.set(block, index);
  }

  return order;
}

/** Puts groups and action blocks back in the order recorded by recordWrittenBlockOrder. */
export function restoreWrittenBlockOrder(list: Element, writtenOrder: WrittenBlockOrder) {
  applyBlockOrder(list, (block) => writtenOrder.get(block) ?? UNRANKED);
}
