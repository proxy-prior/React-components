import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "command-palette-favorites";

export function useFavoriteActions() {
  const [favoriteActionIds, setFavoriteActionIds] = useState<string[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        setFavoriteActionIds(parsed);
      }
    } catch (error) {
      console.error("Failed to load favorite actions:", error);
    }
  }, []);

  // Save favorites to localStorage
  const saveFavorites = useCallback((favorites: string[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error("Failed to save favorite actions:", error);
    }
  }, []);

  // Toggle favorite status
  const toggleFavorite = useCallback((actionId: string) => {
    setFavoriteActionIds((prev) => {
      const isFavorite = prev.includes(actionId);
      let newFavorites;
      
      if (isFavorite) {
        newFavorites = prev.filter((id) => id !== actionId);
      } else {
        newFavorites = [...prev, actionId];
      }
      
      saveFavorites(newFavorites);
      return newFavorites;
    });
    
    return !favoriteActionIds.includes(actionId); // Return true if added, false if removed
  }, [saveFavorites, favoriteActionIds]);

  return {
    favoriteActionIds,
    toggleFavorite,
    isFavorite: (id: string) => favoriteActionIds.includes(id),
  };
}
