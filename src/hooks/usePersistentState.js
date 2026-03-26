import { useEffect, useState, useCallback, useRef } from "react";

/**
 * Nilgiris Travel - Advanced Persistence Hook
 * 1. Syncs state with LocalStorage.
 * 2. Synchronizes data across multiple browser tabs.
 * 3. Handles SSR (Server Side Rendering) environments safely.
 */
export function usePersistentState(key, initialValue) {
  // 1. INITIALIZATION WIRING
  const [state, setState] = useState(() => {
    // Check if we are in a browser environment (SSR check)
    if (typeof window === "undefined") return initialValue;

    try {
      const storedValue = window.localStorage.getItem(key);
      if (storedValue !== null) {
        return JSON.parse(storedValue);
      }
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
    }

    // Support functional initial values like standard useState(() => ...)
    return typeof initialValue === "function" ? initialValue() : initialValue;
  });

  // 2. REF FOR TRACKING (Prevents infinite loops)
  const isFirstRender = useRef(true);

  // 3. STORAGE UPDATE WIRING
  useEffect(() => {
    // Don't overwrite localStorage on the very first render if we just loaded it
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    try {
      if (state === undefined || state === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(state));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, state]);

  // 4. CROSS-TAB SYNCHRONIZATION WIRING
  // If user logs out in Tab A, Tab B will instantly update
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key && event.newValue !== null) {
        try {
          const newValue = JSON.parse(event.newValue);
          setState(newValue);
        } catch {
          // Fallback if data is corrupted
        }
      } else if (event.key === key && event.newValue === null) {
        setState(initialValue);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key, initialValue]);

  return [state, setState];
}