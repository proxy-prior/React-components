import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Clock,
  Search,
  AlertCircle,
  Loader2,
  Keyboard,
  LayoutGrid,
  FileText,
  Settings,
  HelpCircle,
  PlusCircle,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
} from "lucide-react";
import {
  CommandAction,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ActionCategory,
} from "./types";
import { CommandPaletteItem } from "./command-palette-item";
import { useRecentActions } from "./use-recent-actions";
import { useFavoriteActions } from "./use-favorite-actions";
import { useFuzzySearch } from "./use-fuzzy-search";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<ActionCategory, React.ElementType> = {
  recent: Clock,
  navigation: LayoutGrid,
  create: PlusCircle,
  settings: Settings,
  help: HelpCircle,
  search: Search,
};

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: CommandAction[];
  placeholder?: string;
  emptyMessage?: string;
  showQuickSelect?: boolean;
  isDark?: boolean;
}

export function CommandPalette({
  open,
  onOpenChange,
  actions,
  placeholder = "Type a command or search...",
  emptyMessage = "No results found. Try a different search term.",
  showQuickSelect = true,
  isDark = false,
}: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ActionCategory | "all">(
    "all",
  );
  const [breadcrumbs, setBreadcrumbs] = useState<string[]>([]);
  const [currentActions, setCurrentActions] =
    useState<CommandAction[]>(actions);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMac = useMemo(
    () =>
      typeof navigator !== "undefined" &&
      (navigator.platform.toUpperCase().indexOf("MAC") >= 0 ||
        navigator.userAgent.toUpperCase().indexOf("MAC") >= 0),
    [],
  );

  const { recentActionIds, addRecentAction } = useRecentActions();
  const { favoriteActionIds, toggleFavorite, isFavorite } =
    useFavoriteActions();
  const { toast } = useToast();

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSearch("");
      setActiveCategory("all");
      setBreadcrumbs([]);
      setCurrentActions(actions);
      setError(null);
      // Focus input after a short delay to ensure dialog is mounted
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open, actions]);

  // Update current actions when actions prop changes
  useEffect(() => {
    if (breadcrumbs.length === 0) {
      setCurrentActions(actions);
    }
  }, [actions, breadcrumbs.length]);

  // Fuzzy search results
  const searchResults = useFuzzySearch(currentActions, search);

  // Group actions by category
  const groupedActions = useMemo(() => {
    const groups: Record<
      ActionCategory,
      { action: CommandAction; matchedIndices: number[] }[]
    > = {
      recent: [],
      navigation: [],
      create: [],
      settings: [],
      help: [],
      search: [],
    };

    // If no search, show recents first
    if (!search.trim() && breadcrumbs.length === 0) {
      const recentSet = new Set(recentActionIds);
      const recentActions = actions
        .filter((a) => recentSet.has(a.id))
        .sort(
          (a, b) =>
            recentActionIds.indexOf(a.id) - recentActionIds.indexOf(b.id),
        );

      groups.recent = recentActions.map((action) => ({
        action,
        matchedIndices: [],
      }));
    }

    // Add search results to their respective categories
    for (const result of searchResults) {
      const category = search.trim() ? "search" : result.action.category;
      if (category !== "recent") {
        groups[category].push({
          action: result.action,
          matchedIndices: result.matchedIndices,
        });
      }
    }

    // Filter by active category
    if (activeCategory !== "all") {
      const filteredGroups = {
        recent: [],
        navigation: [],
        create: [],
        settings: [],
        help: [],
        search: [],
      } as typeof groups;

      filteredGroups[activeCategory] = groups[activeCategory];
      return filteredGroups;
    }

    return groups;
  }, [
    searchResults,
    search,
    recentActionIds,
    actions,
    breadcrumbs.length,
    activeCategory,
  ]);

  // Handle action selection
  const handleSelect = useCallback(
    async (action: CommandAction) => {
      if (action.disabled) return;

      // If action has children, drill down
      if (action.children && action.children.length > 0) {
        setBreadcrumbs((prev) => [...prev, action.label]);
        setCurrentActions(action.children);
        setSearch("");
        return;
      }

      // Execute the action
      setIsLoading(true);
      setError(null);

      try {
        await action.onSelect();
        addRecentAction(action.id);
        onOpenChange(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    },
    [addRecentAction, onOpenChange],
  );

  // Handle going back in breadcrumbs
  const handleBack = useCallback(() => {
    if (breadcrumbs.length === 0) return;

    const newBreadcrumbs = breadcrumbs.slice(0, -1);
    setBreadcrumbs(newBreadcrumbs);

    // Navigate back through the action tree
    let currentLevel = actions;
    for (const crumb of newBreadcrumbs) {
      const parent = currentLevel.find((a) => a.label === crumb);
      if (parent?.children) {
        currentLevel = parent.children;
      }
    }
    setCurrentActions(currentLevel);
    setSearch("");
  }, [breadcrumbs, actions]);

  // Quick select with Cmd/Ctrl + number (only for navigation category)
  useEffect(() => {
    if (!open || !showQuickSelect) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key >= "1" && e.key <= "9") {
        e.preventDefault();
        const index = parseInt(e.key) - 1;
        const navigationItems = groupedActions.navigation;
        if (navigationItems[index]) {
          handleSelect(navigationItems[index].action);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, showQuickSelect, groupedActions.navigation, handleSelect]);

  // Count total visible actions
  const totalVisibleActions = useMemo(() => {
    return Object.values(groupedActions).reduce(
      (sum, group) => sum + group.length,
      0,
    );
  }, [groupedActions]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "overflow-visible p-0 shadow-none border-0 bg-transparent",
          "max-w-[700px] w-[90vw]",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "duration-200",
          "[&>button]:hidden",
          isDark && "dark",
        )}
      >
        <DialogTitle className="sr-only">Command Menu</DialogTitle>
        <Command
          className="bg-transparent shadow-none overflow-visible [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground/70"
          shouldFilter={false}
        >
          {/* Search input */}
          <div className="flex items-center border rounded-lg bg-popover px-4 mb-4 shadow-none relative transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/20">
            <Search className="mr-3 h-5 w-5 shrink-0 text-muted-foreground/70" />
            <div className="h-6 w-[1px] bg-border mr-3" />
            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or type a command"
              className="flex w-full rounded-md bg-transparent py-3 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 font-light text-base h-12"
            />
            <div className="flex items-center gap-2 shrink-0 ml-2">
              {isLoading && (
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              )}
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                <span className="text-xs">esc</span>
              </kbd>
            </div>
          </div>

          <div className="rounded-lg border bg-popover shadow-none overflow-hidden">
            {/* Filter Bar */}
            {!search && breadcrumbs.length === 0 && (
              <div className="flex gap-2 border-b bg-background/50 backdrop-blur-sm overflow-x-auto no-scrollbar flex-col items-start justify-start px-6 py-5">
                <span className="text-xs font-medium text-muted-foreground whitespace-nowrap shrink-0 mr-1">
                  Filter by:
                </span>
                <div className="flex items-center gap-2">
                  {CATEGORY_ORDER.map((category) => {
                    if (category === "search" || category === "recent")
                      return null;
                    const Icon = CATEGORY_ICONS[category];
                    const isActive = activeCategory === category;
                    return (
                      <Button
                        key={category}
                        variant={isActive ? "secondary" : "outline"}
                        size="sm"
                        className={cn(
                          "h-7 px-3 text-xs gap-1.5 font-normal transition-all",
                          isActive
                            ? "bg-primary text-primary-foreground hover:bg-primary/90 border-transparent"
                            : "text-muted-foreground bg-transparent hover:bg-accent hover:text-accent-foreground border-border/50 rounded-[8px]",
                        )}
                        onClick={() =>
                          setActiveCategory(isActive ? "all" : category)
                        }
                      >
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        {CATEGORY_LABELS[category]}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 text-xs gap-1 font-normal text-muted-foreground bg-transparent hover:bg-accent hover:text-accent-foreground border-border/50 rounded-[8px]"
                  >
                    More <span className="text-[10px]">▼</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Header with breadcrumbs */}
            {breadcrumbs.length > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/30">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  className="h-7 px-2"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  {breadcrumbs.map((crumb, index) => (
                    <React.Fragment key={index}>
                      {index > 0 && <span>/</span>}
                      <span
                        className={
                          index === breadcrumbs.length - 1
                            ? "text-foreground font-medium"
                            : ""
                        }
                      >
                        {crumb}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Error state */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-destructive bg-destructive/10 border-b">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            {/* Results list */}
            <CommandList className="max-h-[400px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {/* Empty state */}
              {totalVisibleActions === 0 && (
                <CommandEmpty className="py-12">
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Search className="h-10 w-10 opacity-30" />
                    <div className="text-center">
                      <p className="font-medium">{emptyMessage}</p>
                      <p className="text-xs mt-1">
                        Try searching for actions, pages, or settings
                      </p>
                    </div>
                  </div>
                </CommandEmpty>
              )}

              {/* Grouped results */}
              {CATEGORY_ORDER.map((category) => {
                const items = groupedActions[category];
                if (items.length === 0) return null;

                // For search results, don't show category header
                if (category === "search" && search.trim()) {
                  return (
                    <CommandGroup key={category}>
                      {items.map((item) => (
                        <CommandPaletteItem
                          key={item.action.id}
                          value={`${category}-${item.action.id}`}
                          action={item.action}
                          matchedIndices={item.matchedIndices}
                          isLoading={isLoading}
                          onSelect={() => handleSelect(item.action)}
                          quickSelectNumber={undefined}
                          isFavorite={isFavorite(item.action.id)}
                          onToggleFavorite={() => {
                            const added = toggleFavorite(item.action.id);
                            if (added) {
                              toast({
                                title: "Added to favourites!",
                                className:
                                  "bg-slate-900 text-white border-slate-800",
                                duration: 2000,
                              });
                            }
                          }}
                        />
                      ))}
                    </CommandGroup>
                  );
                }

                return (
                  <React.Fragment key={category}>
                    <CommandGroup
                      heading={
                        <div className="flex items-center gap-2 px-0.5">
                          {category === "recent" && <></>}
                          {CATEGORY_LABELS[category]}:
                        </div>
                      }
                    >
                      {items.map((item, index) => (
                        <CommandPaletteItem
                          key={item.action.id}
                          value={`${category}-${item.action.id}`}
                          action={item.action}
                          matchedIndices={item.matchedIndices}
                          isLoading={isLoading}
                          onSelect={() => handleSelect(item.action)}
                          quickSelectNumber={
                            category === "navigation" &&
                            showQuickSelect &&
                            index < 9
                              ? index + 1
                              : undefined
                          }
                          isFavorite={isFavorite(item.action.id)}
                          onToggleFavorite={() => {
                            const added = toggleFavorite(item.action.id);
                            if (added) {
                              toast({
                                title: "Added to favourites!",
                                className:
                                  "bg-slate-900 text-white border-slate-800",
                                duration: 2000,
                              });
                            }
                          }}
                        />
                      ))}
                    </CommandGroup>
                    <CommandSeparator />
                  </React.Fragment>
                );
              })}
            </CommandList>

            {/* Footer with keyboard hints */}
            <div className="flex items-center justify-between border-t bg-muted/30 text-xs text-muted-foreground py-4 px-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-muted border font-medium text-[10px]">
                    /
                  </div>
                  <span>view commands</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-muted border font-medium text-[10px]">
                    F
                  </div>
                  <span>Favorite</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center">
                    <div className="flex h-5 w-5 items-center justify-center rounded-l bg-muted border border-r-0">
                      <ArrowUp className="h-3 w-3" />
                    </div>
                    <div className="flex h-5 w-5 items-center justify-center rounded-r bg-muted border">
                      <ArrowDown className="h-3 w-3" />
                    </div>
                  </div>
                  <span>to navigate</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-muted border">
                    <CornerDownLeft className="h-3 w-3" />
                  </div>
                  <span>to select an option</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-primary cursor-pointer hover:underline">
                <Settings className="h-3.5 w-3.5" />
                <span>Edit commands</span>
              </div>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
