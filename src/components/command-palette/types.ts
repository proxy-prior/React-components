import { LucideIcon } from "lucide-react";

export type ActionCategory = 
  | "navigation" 
  | "create" 
  | "settings" 
  | "help" 
  | "recent"
  | "search";

export interface CommandAction {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  shortcut?: string[];
  category: ActionCategory;
  keywords?: string[];
  disabled?: boolean;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  onSelect: () => void | Promise<void>;
  children?: CommandAction[];
}

export interface CommandGroup {
  heading: string;
  category: ActionCategory;
  actions: CommandAction[];
}

export interface CommandPaletteState {
  isOpen: boolean;
  search: string;
  selectedIndex: number;
  isLoading: boolean;
  error: string | null;
  breadcrumbs: string[];
  currentActions: CommandAction[];
}

export interface RecentAction {
  id: string;
  timestamp: number;
}

export const CATEGORY_LABELS: Record<ActionCategory, string> = {
  navigation: "Navigation",
  create: "Create",
  settings: "Settings",
  help: "Help",
  recent: "Recent searches",
  search: "Search Results",
};

export const CATEGORY_ORDER: ActionCategory[] = [
  "recent",
  "navigation",
  "create",
  "settings",
  "help",
  "search",
];
