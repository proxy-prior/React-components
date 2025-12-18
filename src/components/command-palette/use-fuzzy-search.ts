import { useMemo } from "react";
import { CommandAction } from "./types";

interface FuzzyMatch {
  action: CommandAction;
  score: number;
  matchedIndices: number[];
}

// Simple fuzzy search implementation with typo tolerance
function fuzzyMatch(text: string, query: string): { score: number; indices: number[] } | null {
  const textLower = text.toLowerCase();
  const queryLower = query.toLowerCase();
  
  if (!query) return { score: 1, indices: [] };
  
  // Exact match gets highest score
  if (textLower === queryLower) {
    return { score: 100, indices: Array.from({ length: text.length }, (_, i) => i) };
  }
  
  // Contains match
  const containsIndex = textLower.indexOf(queryLower);
  if (containsIndex !== -1) {
    const indices = Array.from({ length: query.length }, (_, i) => containsIndex + i);
    // Score based on position (earlier = better)
    const positionBonus = 1 - (containsIndex / text.length) * 0.5;
    return { score: 80 * positionBonus, indices };
  }
  
  // Fuzzy match with character-by-character matching
  let queryIndex = 0;
  let score = 0;
  const indices: number[] = [];
  let consecutiveMatches = 0;
  let lastMatchIndex = -1;
  
  for (let i = 0; i < textLower.length && queryIndex < queryLower.length; i++) {
    if (textLower[i] === queryLower[queryIndex]) {
      indices.push(i);
      
      // Bonus for consecutive matches
      if (lastMatchIndex === i - 1) {
        consecutiveMatches++;
        score += 5 * consecutiveMatches;
      } else {
        consecutiveMatches = 0;
      }
      
      // Bonus for matching at word boundaries
      if (i === 0 || text[i - 1] === " " || text[i - 1] === "-" || text[i - 1] === "_") {
        score += 10;
      }
      
      score += 10;
      lastMatchIndex = i;
      queryIndex++;
    }
  }
  
  // All query characters must be found
  if (queryIndex !== queryLower.length) {
    // Try with typo tolerance (allow one character skip)
    return fuzzyMatchWithTypoTolerance(textLower, queryLower);
  }
  
  // Normalize score based on text length
  const lengthPenalty = Math.max(0.5, 1 - (text.length - query.length) / 50);
  
  return { score: score * lengthPenalty, indices };
}

function fuzzyMatchWithTypoTolerance(text: string, query: string): { score: number; indices: number[] } | null {
  // Try skipping each character in the query to handle typos
  for (let skipIndex = 0; skipIndex < query.length; skipIndex++) {
    const modifiedQuery = query.slice(0, skipIndex) + query.slice(skipIndex + 1);
    if (modifiedQuery.length === 0) continue;
    
    let queryIndex = 0;
    const indices: number[] = [];
    
    for (let i = 0; i < text.length && queryIndex < modifiedQuery.length; i++) {
      if (text[i] === modifiedQuery[queryIndex]) {
        indices.push(i);
        queryIndex++;
      }
    }
    
    if (queryIndex === modifiedQuery.length) {
      // Found a match with one typo
      return { score: 30, indices };
    }
  }
  
  return null;
}

export function useFuzzySearch(actions: CommandAction[], query: string): FuzzyMatch[] {
  return useMemo(() => {
    if (!query.trim()) {
      return actions.map((action) => ({
        action,
        score: 0,
        matchedIndices: [],
      }));
    }
    
    const matches: FuzzyMatch[] = [];
    
    for (const action of actions) {
      // Search in label
      const labelMatch = fuzzyMatch(action.label, query);
      
      // Search in description
      const descMatch = action.description 
        ? fuzzyMatch(action.description, query) 
        : null;
      
      // Search in keywords
      let keywordScore = 0;
      if (action.keywords) {
        for (const keyword of action.keywords) {
          const match = fuzzyMatch(keyword, query);
          if (match && match.score > keywordScore) {
            keywordScore = match.score * 0.8; // Keywords are slightly less important
          }
        }
      }
      
      // Take the best match
      const bestScore = Math.max(
        labelMatch?.score ?? 0,
        (descMatch?.score ?? 0) * 0.7, // Description matches are less important
        keywordScore
      );
      
      if (bestScore > 0) {
        matches.push({
          action,
          score: bestScore,
          matchedIndices: labelMatch?.indices ?? [],
        });
      }
    }
    
    // Sort by score (highest first)
    return matches.sort((a, b) => b.score - a.score);
  }, [actions, query]);
}

// Utility to highlight matched characters
export function highlightMatches(text: string, indices: number[]): { text: string; highlighted: boolean }[] {
  if (indices.length === 0) {
    return [{ text, highlighted: false }];
  }
  
  const result: { text: string; highlighted: boolean }[] = [];
  let lastIndex = 0;
  
  const sortedIndices = [...indices].sort((a, b) => a - b);
  
  for (const index of sortedIndices) {
    if (index > lastIndex) {
      result.push({ text: text.slice(lastIndex, index), highlighted: false });
    }
    result.push({ text: text[index], highlighted: true });
    lastIndex = index + 1;
  }
  
  if (lastIndex < text.length) {
    result.push({ text: text.slice(lastIndex), highlighted: false });
  }
  
  return result;
}
