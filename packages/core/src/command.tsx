import { CommandActions, useCommandActions } from "./actions";
import {
  CommandRoot,
  CommandInput,
  CommandList,
  CommandItem,
  CommandGroup,
  CommandEmpty,
  CommandSeparator,
  CommandLoading,
} from "./components";
import type { CommandProps } from "./components";
import type { CommandAction } from "./types";

let paletteCounter = 0;

function createPaletteId() {
  paletteCounter += 1;
  return `cmdi-${paletteCounter}`;
}

export interface CreateCommandPaletteOptions extends Omit<CommandProps, "children"> {}

export const Command = Object.assign(CommandRoot, {
  Input: CommandInput,
  List: CommandList,
  Item: CommandItem,
  Group: CommandGroup,
  Empty: CommandEmpty,
  Separator: CommandSeparator,
  Loading: CommandLoading,
  Actions: CommandActions,
});

export function createCommandPalette(options: CreateCommandPaletteOptions = {}) {
  const palette = options.palette ?? createPaletteId();

  function PaletteCommand(props: CommandProps) {
    return <Command {...options} {...props} palette={props.palette ?? palette} />;
  }

  function usePaletteActions(actions: CommandAction[]) {
    useCommandActions(palette, actions);
  }

  const BoundCommand = Object.assign(PaletteCommand, {
    Input: CommandInput,
    List: CommandList,
    Item: CommandItem,
    Group: CommandGroup,
    Empty: CommandEmpty,
    Separator: CommandSeparator,
    Loading: CommandLoading,
    Actions: CommandActions,
  });

  return {
    Command: BoundCommand,
    usePaletteActions,
    palette,
  };
}
