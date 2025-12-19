import React from "react";
import { CommandItem, CommandShortcut } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Loader2 } from "lucide-react";
import { CommandAction } from "./types";
import { highlightMatches } from "./use-fuzzy-search";
import { cn } from "@/lib/utils";

interface CommandPaletteItemProps {
  action: CommandAction;
  matchedIndices?: number[];
  isLoading?: boolean;
  onSelect: () => void;
  quickSelectNumber?: number;
}

export function CommandPaletteItem({
  action,
  matchedIndices = [],
  isLoading = false,
  onSelect,
  quickSelectNumber,
}: CommandPaletteItemProps) {
  const Icon = action.icon;
  const hasChildren = action.children && action.children.length > 0;
  const isMac =
    typeof navigator !== "undefined" &&
    navigator.platform.toUpperCase().indexOf("MAC") >= 0;

  return (
    <CommandItem
      value={action.id}
      onSelect={onSelect}
      disabled={action.disabled || isLoading}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 cursor-pointer group",
        "aria-selected:bg-accent aria-selected:text-accent-foreground",
        "transition-colors duration-150",
        action.disabled && "opacity-50 cursor-not-allowed",
      )}
    >
      {/* Icon */}
      {Icon && (
        <div className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-muted-foreground/70 group-data-[selected=true]:text-accent-foreground">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Icon className="h-4 w-4" />
          )}
        </div>
      )}
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-normal text-foreground/90 truncate group-data-[selected=true]:text-accent-foreground">{action.label}</span>
          {action.badge && (
            <Badge
              variant={action.badgeVariant || "secondary"}
              className="text-[10px] px-1.5 py-0 h-4 font-normal"
            >
              {action.badge}
            </Badge>
          )}
        </div>
        {action.description && <></>}
      </div>
      {/* Right side: shortcuts, drill-down indicator, or quick select */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {quickSelectNumber !== undefined && quickSelectNumber <= 9 ? (
          <div className="hidden sm:flex items-center gap-1">
            <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex">
              {isMac ? "⌘" : "Ctrl"}
            </kbd>
            <span className="text-muted-foreground/50 text-[10px]">+</span>
            <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex">
              {quickSelectNumber}
            </kbd>
          </div>
        ) : action.shortcut?.length ? (
          <div className="hidden sm:flex items-center gap-1">
            {action.shortcut.map((key, index) => (
              <React.Fragment key={index}>
                <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex">
                  {key}
                </kbd>
                {index < action.shortcut!.length - 1 && (
                  <span className="text-muted-foreground/50 text-[10px]">+</span>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : null}

        {hasChildren && (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
    </CommandItem>
  );
}
