import React, { createContext, useContext, useMemo, useRef } from 'react';

// Map a key (derived from query+sort+filters) -> ordered list of ids
export type ListSnapshot = { ids: number[]; key: string };

const ListCtx = createContext<{
  setSnapshot: (snap: ListSnapshot) => void;
  getSnapshot: (key: string) => ListSnapshot | null;
} | null>(null);

export const ListStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mapRef = useRef(new Map<string, number[]>());

  const api = useMemo(() => ({
    setSnapshot: (snap: ListSnapshot) => {
      mapRef.current.set(snap.key, snap.ids);
      sessionStorage.setItem(`listSnapshot::${snap.key}`, JSON.stringify(snap.ids));
    },
    getSnapshot: (key: string) => {
      const inMem = mapRef.current.get(key);
      if (inMem) return { key, ids: inMem };
      const raw = sessionStorage.getItem(`listSnapshot::${key}`);
      if (!raw) return null;
      const ids: number[] = JSON.parse(raw);
      mapRef.current.set(key, ids);
      return { key, ids };
    },
  }), []);

  return <ListCtx.Provider value={api}>{children}</ListCtx.Provider>;
};

export const useListStore = () => {
  const ctx = useContext(ListCtx);
  if (!ctx) throw new Error('useListStore must be used within ListStoreProvider');
  return ctx;
};
