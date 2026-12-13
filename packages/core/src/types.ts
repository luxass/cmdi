export interface CommandItemData {
  id: string;
  value: string;
  keywords?: string[];
  disabled?: boolean;
  groupId?: string;
}

export interface CommandAction {
  id?: string;
  value: string;
  keywords?: string[];
  onSelect: () => void;
  disabled?: boolean;
}

export interface CommandState {
  search: string;
  value: string | null;
  selectedId: string | null;
  items: Map<string, CommandItemData>;
  filteredIds: string[];
  loading: boolean;
}

export interface CommandStoreOptions {
  initialSearch?: string;
  initialValue?: string;
  value?: string;
  filter?: (value: string, search: string, keywords?: string[]) => number;
  shouldFilter?: boolean;
  loop?: boolean;
  onValueChange?: (value: string) => void;
  disablePointerSelection?: boolean;
}

export interface CommandStore {
  getState: () => CommandState;
  /** React snapshot reads must not flush a partially registered list. */
  getSnapshot?: () => CommandState;
  subscribe: (callback: () => void) => () => void;
  /** Subscribe only to changes that can affect this item's visibility or selection. */
  subscribeItem?: (id: string, callback: () => void) => () => void;
  configure: (options: CommandStoreOptions) => void;
  getConfig: () => CommandStoreOptions;
  setSearch: (value: string) => void;
  setValue: (value: string | null, notify?: boolean) => void;
  selectItem: (id: string, notify?: boolean) => void;
  selectNext: () => void;
  selectPrev: () => void;
  /**
   * Tells the store the order the items are shown in. Arrow-key navigation follows this order.
   * `ids` are item ids in visible order; ids the store does not know are ignored, and items
   * that are not listed keep their position.
   */
  syncOrder: (ids: string[]) => void;
  /**
   * Starts collecting registerItem and unregisterItem calls. Subscribers are notified once, when
   * the outermost batch ends. getState still returns the collected items while a batch is open.
   */
  beginRegistrationBatch: () => void;
  /** Ends a batch started by beginRegistrationBatch. The outermost end notifies subscribers. */
  endRegistrationBatch: () => void;
  registerItem: (id: string, data: CommandItemData) => void;
  unregisterItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export interface CommandProviderProps {
  children: React.ReactNode;
  store: CommandStore;
  palette?: string | null;
  /** Id of the list element. `Command.Input` points `aria-controls` at it. Generated when omitted. */
  listId?: string;
}
