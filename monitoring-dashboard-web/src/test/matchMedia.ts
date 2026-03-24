import { vi } from "vitest";

type QueryState = { matches: boolean; listeners: Set<() => void> };

const stores = new Map<string, QueryState>();

function getState(query: string): QueryState {
  if (!stores.has(query)) stores.set(query, { matches: false, listeners: new Set() });
  return stores.get(query)!;
}

export function resetMatchMediaMocks() {
  stores.clear();
}

export function setMatchMedia(query: string, matches: boolean) {
  const s = getState(query);
  s.matches = matches;
  s.listeners.forEach((cb) => cb());
}

export function installMatchMediaMock() {
  window.matchMedia = vi.fn((query: string) => {
    const s = getState(query);
    return {
      get matches() {
        return s.matches;
      },
      media: query,
      addEventListener: (_: string, cb: () => void) => {
        s.listeners.add(cb);
      },
      removeEventListener: (_: string, cb: () => void) => {
        s.listeners.delete(cb);
      },
      addListener: (cb: () => void) => s.listeners.add(cb),
      removeListener: (cb: () => void) => s.listeners.delete(cb),
      dispatchEvent: vi.fn(),
    } as MediaQueryList;
  }) as typeof window.matchMedia;
}
