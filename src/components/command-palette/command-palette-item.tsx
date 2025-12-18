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

  return (
    <CommandItem
      value={action.id}
      onSelect={onSelect}
      disabled={action.disabled || isLoading}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 cursor-pointer",
        "aria-selected:bg-accent aria-selected:text-accent-foreground",
        "transition-colors duration-150",
        action.disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {/* Icon */}
      {Icon && (
        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-muted-foreground">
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
          <span className="font-medium truncate">
            {highlightMatches(action.label, matchedIndices).map((segment, index) => 
              segment.highlighted ? (
                <mark key={index} className="bg-primary/20 text-foreground rounded-sm px-0.5">
                  {segment.text}
                </mark>
              ) : (
                <span key={index}>{segment.text}</span>
              )
            )}
          </span>
          {action.badge && (
            <Badge 
              variant={action.badgeVariant || "secondary"} 
              className="text-[10px] px-1.5 py-0"
            >
              {action.badge}
            </Badge>
          )}
        </div>
        {action.description && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {action.description}
          </p>
        )}
      </div>

      {/* Right side: shortcuts, drill-down indicator, or quick select */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {quickSelectNumber !== undefined && quickSelectNumber <= 9 && (
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            ⌘{quickSelectNumber}
          </kbd>
        )}
        
        {action.shortcut && action.shortcut.length > 0 && (
          <CommandShortcut className="flex gap-0.5">
            {action.shortcut.map((key, index) => (
              <kbd
                key={index}
                className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground"
              >
                {key}
              </kbd>
            ))}
          </CommandShortcut>
        )}
        
        {hasChildren && (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
    </CommandItem>
  );
}
