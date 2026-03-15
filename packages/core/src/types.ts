export interface CommandItemData {
  id: string;
  value: string;
  keywords?: string[];
  disabled?: boolean;
  groupId?: string;
}

export interface CommandAction {
  id?: string;
  label: string;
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
  subscribe: (callback: () => void) => () => void;
  configure: (options: CommandStoreOptions) => void;
  getConfig: () => CommandStoreOptions;
  setSearch: (value: string) => void;
  setValue: (value: string | null, notify?: boolean) => void;
  selectItem: (id: string, notify?: boolean) => void;
  selectNext: () => void;
  selectPrev: () => void;
  registerItem: (id: string, data: CommandItemData) => void;
  unregisterItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export interface CommandProviderProps {
  children: React.ReactNode;
  store: CommandStore;
  palette?: string | null;
}
