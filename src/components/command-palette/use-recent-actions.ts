import { useState, useEffect, useCallback } from "react";
import { RecentAction } from "./types";

const STORAGE_KEY = "command-palette-recents";
const MAX_RECENTS = 2;

export function useRecentActions() {
  const [recentActions, setRecentActions] = useState<RecentAction[]>([]);

  // Load recents from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as RecentAction[];
        setRecentActions(parsed);
      }
    } catch (error) {
      console.error("Failed to load recent actions:", error);
    }
  }, []);

  // Save recents to localStorage
  const saveRecents = useCallback((recents: RecentAction[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recents));
    } catch (error) {
      console.error("Failed to save recent actions:", error);
    }
  }, []);

  // Add an action to recents
  const addRecentAction = useCallback((actionId: string) => {
    setRecentActions((prev) => {
      // Remove if already exists
      const filtered = prev.filter((r) => r.id !== actionId);
      
      // Add to front with new timestamp
      const newRecents = [
        { id: actionId, timestamp: Date.now() },
        ...filtered,
      ].slice(0, MAX_RECENTS);
      
      saveRecents(newRecents);
      return newRecents;
    });
  }, [saveRecents]);

  // Clear all recents
  const clearRecents = useCallback(() => {
    setRecentActions([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Get recent action IDs
  const recentActionIds = recentActions.map((r) => r.id);

  return {
    recentActionIds,
    addRecentAction,
    clearRecents,
  };
}
