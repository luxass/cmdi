export interface CommandItemData {
  id: string;
  value: string;
  keywords?: string[];
  disabled?: boolean;
  groupId?: string;
}

export interface CommandAction {
  id: string;
  label: string;
  action: () => void;
  icon?: React.ReactNode;
  keywords?: string[];
  disabled?: boolean;
}

export interface PaletteAction {
  id: string;
  name?: string;
  label?: string;
  keywords?: string[];
  perform: () => void;
  enabled?: boolean;
  icon?: React.ReactNode;
}

export interface CommandState {
  search: string;
  selectedId: string | null;
  selectedValue: string | null;
  items: Map<string, CommandItemData>;
  filteredIds: string[];
  loading: boolean;
  open: boolean;
  actions: CommandAction[];
}

export interface CommandStore {
  getState: () => CommandState;
  setSearch: (value: string) => void;
  selectItem: (id: string) => void;
  selectNext: () => void;
  selectPrev: () => void;
  registerItem: (id: string, data: CommandItemData) => void;
  unregisterItem: (id: string) => void;
  setOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  registerActions: (id: string, actions: CommandAction[]) => void;
  unregisterActions: (id: string) => void;
  subscribe: (callback: () => void) => () => void;
}

export interface CommandContextValue {
  store: CommandStore;
  onValueChange?: (value: string) => void;
}

export interface CommandProviderProps {
  children: React.ReactNode;
  filter?: (value: string, search: string, keywords?: string[]) => number;
  shouldFilter?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  onSelect?: (value: string) => void;
  loop?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  loading?: boolean;
  store?: CommandStore;
}

export interface UseCommandItemOptions {
  value: string;
  keywords?: string[];
  disabled?: boolean;
  groupId?: string;
}

export interface UseCommandItemReturn {
  id: string;
  isSelected: boolean;
  isVisible: boolean;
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
