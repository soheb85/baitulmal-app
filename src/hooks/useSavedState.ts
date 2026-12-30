"use client";

import { useCallback, useEffect, useState } from "react";

// State that survives opening a family and coming back, for as long as the tab is open.
// Only the keys of "initial" are read back, so a filter that no longer exists is dropped.
// "ready" turns true once the saved values are in place; load data only after that.
export function useSavedState<T extends Record<string, unknown>>(key: string, initial: T) {
  const [{ state, ready }, setValue] = useState({ state: initial, ready: false });

  useEffect(() => {
    let saved: Record<string, unknown> = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(key) || "{}") || {};
    } catch {
      // Unreadable: start fresh
    }
    // The server cannot read this storage, so the first render must not use it either
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue((current) => {
      const known = Object.entries(saved).filter(([name, value]) => typeof value === typeof current.state[name]);
      return { state: { ...current.state, ...Object.fromEntries(known) }, ready: true };
    });
  }, [key]);

  useEffect(() => {
    if (ready) sessionStorage.setItem(key, JSON.stringify(state));
  }, [key, ready, state]);

  const update = useCallback(
    (change: Partial<T>) => setValue((current) => ({ ...current, state: { ...current.state, ...change } })),
    []
  );
  return { state, update, ready };
}
