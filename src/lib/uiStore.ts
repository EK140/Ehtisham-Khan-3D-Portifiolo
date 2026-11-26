import { useSyncExternalStore } from 'react';

export type UIState = {
  activeSection: number;
  activeProject: number;
  activeJourney: number;
  hoveredSkill: string | null;
  loaded: boolean;
};

let state: UIState = { activeSection: 0, activeProject: 0, activeJourney: 0, hoveredSkill: null, loaded: false };
const listeners = new Set<() => void>();

export const ui = {
  get: () => state,
  set(patch: Partial<UIState>) {
    const keys = Object.keys(patch) as (keyof UIState)[];
    if (keys.every((k) => state[k] === patch[k])) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(
    ui.subscribe,
    () => selector(state),
    () => selector(state)
  );
}
