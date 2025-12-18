export { CommandPalette } from "./command-palette";
export { CommandPaletteProvider, useCommandPalette } from "./command-palette-context";
export { CommandPaletteItem } from "./command-palette-item";
export { useRecentActions } from "./use-recent-actions";
export { useFuzzySearch, highlightMatches } from "./use-fuzzy-search";
export type { 
  CommandAction, 
  CommandGroup, 
  ActionCategory, 
  CommandPaletteState,
  RecentAction 
} from "./types";
export { CATEGORY_LABELS, CATEGORY_ORDER } from "./types";
export { createDemoActions } from "./demo-actions";
