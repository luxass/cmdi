export interface CommandItemData {
  id: string;
  value: string;
  keywords?: string[];
  disabled?: boolean;
  groupId?: string;
}

export interface CommandAction {
  id: string;
  value?: string;
  label?: string;
  keywords?: string[];
  onSelect?: () => void;
  perform?: () => void;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  shortcut?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  forceMount?: boolean;
}

export interface CommandState {
  search: string;
  selectedId: string | null;
  items: Map<string, CommandItemData>;
  filteredIds: string[];
  loading: boolean;
  open: boolean;
}

export interface CommandStoreOptions {
  initialSearch?: string;
  filter?: (value: string, search: string, keywords?: string[]) => number;
  shouldFilter?: boolean;
  loop?: boolean;
  onValueChange?: (value: string) => void;
}

export interface CommandStore {
  getState: () => CommandState;
  subscribe: (callback: () => void) => () => void;
  configure: (options: CommandStoreOptions) => void;
  setSearch: (value: string) => void;
  selectItem: (id: string) => void;
  selectNext: () => void;
  selectPrev: () => void;
  registerItem: (id: string, data: CommandItemData) => void;
  unregisterItem: (id: string) => void;
  setOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
}

export interface CommandProviderProps {
  children: React.ReactNode;
  store: CommandStore;
}

export interface UseCommandShortcutOptions {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  enabled?: boolean;
}
