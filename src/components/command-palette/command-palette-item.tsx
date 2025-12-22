import React from "react";
import { CommandItem, CommandShortcut } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Loader2, Star } from "lucide-react";
import { CommandAction } from "./types";
import { highlightMatches } from "./use-fuzzy-search";
import { cn } from "@/lib/utils";

interface CommandPaletteItemProps {
  action: CommandAction;
  matchedIndices?: number[];
  isLoading?: boolean;
  onSelect: () => void;
  quickSelectNumber?: number;
  value?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export function CommandPaletteItem({
  action,
  matchedIndices = [],
  isLoading = false,
  onSelect,
  quickSelectNumber,
  value,
  isFavorite = false,
  onToggleFavorite,
}: CommandPaletteItemProps) {
  const Icon = action.icon;
  const hasChildren = action.children && action.children.length > 0;
  const isMac =
    typeof navigator !== "undefined" &&
    (navigator.platform.toUpperCase().indexOf("MAC") >= 0 ||
      navigator.userAgent.toUpperCase().indexOf("MAC") >= 0);

  return (
    <CommandItem
      value={value || action.id}
      onSelect={onSelect}
      disabled={action.disabled || isLoading}
      className={cn(
        "flex items-center gap-3 py-2.5 cursor-pointer group",
        "aria-selected:bg-accent aria-selected:text-accent-foreground",
        "transition-colors duration-150",
        action.disabled && "opacity-50 cursor-not-allowed px-6",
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
      <div className="flex-1 flex min-w-0 gap-3 w-fit justify-start items-center">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm truncate group-data-[selected=true]:text-accent-foreground font-normal text-dark-background">
            {action.label}
          </span>
          {action.badge && (
            <Badge
              variant={action.badgeVariant || "secondary"}
              className="text-[10px] px-1.5 py-0 h-4 font-normal rounded-sm"
            >
              {action.badge}
            </Badge>
          )}
        </div>
        <div
          role={"button"}
          onClick={() => console.log("onClick")}
          className={
            "flex items-center justify-center h-6 w-6 rounded-md hover:bg-muted/80 transition-colors mr-1 text-muted-foreground/30 hover:text-muted-foreground opacity-0 group-hover:opacity-100 group-data-[selected=true]:opacity-100"
          }
          tabIndex={-1}
        >
          <Star className={"lucide lucide-star h-4 w-4"}></Star>
        </div>
        {action.description && (
          <span className="text-xs text-muted-foreground/50 truncate hidden sm:block text-right max-w-[300px] group-data-[selected=true]:text-accent-foreground/70">
            {action.description}
          </span>
        )}
      </div>
      {/* Right side: shortcuts, drill-down indicator, or quick select */}
      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
        {onToggleFavorite && <></>}

        {action.shortcut && action.shortcut.length > 0 && (
          <div className="hidden sm:flex items-center gap-1">
            {action.shortcut.map((key, index) => (
              <React.Fragment key={index}>
                <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex group-data-[selected=true]:bg-background/20 group-data-[selected=true]:text-accent-foreground">
                  {key === "⌘" && !isMac ? "Ctrl" : key}
                </kbd>
                {index < action.shortcut!.length - 1 && (
                  <span className="text-muted-foreground/50 text-[10px]">
                    +
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {quickSelectNumber !== undefined &&
        quickSelectNumber <= 9 &&
        !action.shortcut ? (
          <div className="hidden sm:flex items-center gap-1">
            <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex group-data-[selected=true]:bg-background/20 group-data-[selected=true]:text-accent-foreground">
              {isMac ? "⌘" : "Ctrl"}
            </kbd>
            <span className="text-muted-foreground/50 text-[10px]">+</span>
            <kbd className="h-5 min-w-[20px] select-none items-center justify-center rounded border bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100 flex group-data-[selected=true]:bg-background/20 group-data-[selected=true]:text-accent-foreground">
              {quickSelectNumber}
            </kbd>
          </div>
        ) : null}

        {hasChildren && (
          <ChevronRight className="h-4 w-4 text-muted-foreground group-data-[selected=true]:text-accent-foreground" />
        )}
      </div>
    </CommandItem>
  );
}
