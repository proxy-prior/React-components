import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CommandAction } from "./types";
import { CommandPalette } from "./command-palette";

interface CommandPaletteContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  registerActions: (actions: CommandAction[]) => void;
  unregisterActions: (actionIds: string[]) => void;
  actions: CommandAction[];
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

export function useCommandPalette() {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error("useCommandPalette must be used within a CommandPaletteProvider");
  }
  return context;
}

interface CommandPaletteProviderProps {
  children: React.ReactNode;
  defaultActions?: CommandAction[];
}

export function CommandPaletteProvider({ 
  children, 
  defaultActions = [] 
}: CommandPaletteProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [actions, setActions] = useState<CommandAction[]>(defaultActions);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  const registerActions = useCallback((newActions: CommandAction[]) => {
    setActions((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const uniqueNewActions = newActions.filter((a) => !existingIds.has(a.id));
      return [...prev, ...uniqueNewActions];
    });
  }, []);

  const unregisterActions = useCallback((actionIds: string[]) => {
    const idsToRemove = new Set(actionIds);
    setActions((prev) => prev.filter((a) => !idsToRemove.has(a.id)));
  }, []);

  // Global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘K (Mac) or Ctrl+K (Windows)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
      
      // Escape to close
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        close();
      }
    };

    document.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => document.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [toggle, close, isOpen]);

  return (
    <CommandPaletteContext.Provider
      value={{
        isOpen,
        open,
        close,
        toggle,
        registerActions,
        unregisterActions,
        actions,
      }}
    >
      {children}
      <CommandPalette 
        open={isOpen} 
        onOpenChange={setIsOpen} 
        actions={actions} 
      />
    </CommandPaletteContext.Provider>
  );
}
