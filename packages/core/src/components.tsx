import * as React from "react";
import { useCommand, useCommandItem, useCommandState } from "./context";

// Command Input
export interface CommandInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
}

export function CommandInput({
  placeholder,
  className,
  onKeyDown,
  ...props
}: CommandInputProps) {
  const { store, onValueChange } = useCommand();
  const search = useCommandState((state) => state.search);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      store.selectNext();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      store.selectPrev();
    } else if (e.key === "Enter") {
      const selectedId = store.getState().selectedId;
      if (selectedId) {
        const selectedElement = document.getElementById(selectedId);
        selectedElement?.click();
      }
    }
    onKeyDown?.(e);
  };

  return (
    <input
      {...props}
      cmd-input=""
      className={className}
      value={search}
      onChange={(e) => {
        store.setSearch(e.target.value);
        onValueChange?.(e.target.value);
      }}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
    />
  );
}

// Command List
export interface CommandListProps {
  children: React.ReactNode;
  className?: string;
}

export function CommandList({ children, className }: CommandListProps) {
  const actions = useCommandState((state) => state.actions);

  return (
    <div cmd-list="" className={className}>
      {children}
      {actions.length > 0 && (
        <div cmd-actions="">
          {actions.map((action) => (
            <CommandItem
              key={action.id}
              value={action.label}
              onSelect={action.action}
              icon={action.icon}
              keywords={action.keywords}
              disabled={action.disabled}
            >
              {action.label}
            </CommandItem>
          ))}
        </div>
      )}
    </div>
  );
}

// Command Item
export interface CommandItemProps {
  children: React.ReactNode;
  value: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
  className?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  forceMount?: boolean;
}

export function CommandItem({
  children,
  value,
  keywords,
  disabled,
  onSelect,
  className,
  icon,
  shortcut,
  forceMount,
}: CommandItemProps) {
  const { id, isSelected, isVisible } = useCommandItem(value, keywords, disabled);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!disabled) {
        onSelect?.();
      }
    }
  };

  if (!isVisible && !forceMount) return null;

  return (
    <div
      cmd-item=""
      className={className}
      role="option"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={Boolean(disabled)}
      aria-selected={Boolean(isSelected)}
      data-selected={isSelected}
      data-disabled={disabled}
      data-visible={isVisible}
      data-value={value}
      id={id}
      onClick={() => !disabled && onSelect?.()}
      onKeyDown={handleKeyDown}
    >
      {icon && <span data-slot="icon">{icon}</span>}
      <span data-slot="item">{children}</span>
      {shortcut && <kbd data-slot="shortcut">{shortcut}</kbd>}
    </div>
  );
}

// Command Group
export interface CommandGroupProps {
  children: React.ReactNode;
  heading?: string;
  className?: string;
  forceMount?: boolean;
}

export function CommandGroup({ children, heading, className, forceMount }: CommandGroupProps) {
  return (
    <div cmd-group="" className={className} data-force-mount={forceMount} role="group">
      {heading && <div cmd-group-heading="">{heading}</div>}
      <div cmd-group-items="">{children}</div>
    </div>
  );
}

// Command Empty
export interface CommandEmptyProps {
  children?: React.ReactNode;
  className?: string;
}

export function CommandEmpty({
  children = "No results found.",
  className,
}: CommandEmptyProps) {
  const filteredLength = useCommandState((state) => state.filteredIds.length);

  if (filteredLength > 0) return null;

  return (
    <div cmd-empty="" className={className} role="presentation">
      {children}
    </div>
  );
}

// Command Separator
export interface CommandSeparatorProps {
  className?: string;
}

export function CommandSeparator({ className }: CommandSeparatorProps) {
  return <div cmd-separator="" className={className} role="separator" />;
}

// Command Loading
export interface CommandLoadingProps {
  className?: string;
}

export function CommandLoading({ className }: CommandLoadingProps) {
  const loading = useCommandState((state) => state.loading);

  if (!loading) return null;

  return (
    <div cmd-loading="" className={className} role="progressbar" aria-busy="true">
      {null}
    </div>
  );
}
