import React, { createContext, useContext, useMemo, useState } from 'react';

export type LibraryItem = {
  id: string;
  name: string;
  category: 'Riser' | 'Cushion' | 'Support' | 'Mat';
  description: string;
  checkedOut: boolean;
};

export type SessionRecord = {
  id: string;
  startTime: number;
  endTime: number;
  itemIds: string[];
  ratings: Record<string, number>; // itemId -> 1-5
};

export type ScanRecord = {
  id: string;
  date: number;
  locationName: string;
  rating: number; // 1-5
  factors: { label: string; score: number }[];
};

const initialItems: LibraryItem[] = [
  {
    id: 'riser-1',
    name: 'Laptop Riser',
    category: 'Riser',
    description: 'Raises your screen to eye level to ease neck strain.',
    checkedOut: false,
  },
  {
    id: 'cushion-1',
    name: 'Seat Cushion',
    category: 'Cushion',
    description: 'Memory foam cushion that relieves tailbone and lower back pressure.',
    checkedOut: false,
  },
  {
    id: 'support-1',
    name: 'Lumbar Support Pillow',
    category: 'Support',
    description: 'Straps to any chair back to maintain a healthy spine curve.',
    checkedOut: false,
  },
  {
    id: 'mat-1',
    name: 'Anti-Fatigue Mat',
    category: 'Mat',
    description: 'Cushions your feet for standing desks or floor seating.',
    checkedOut: false,
  },
];

type StoreContextValue = {
  items: LibraryItem[];
  checkoutItem: (id: string) => void;
  returnItem: (id: string) => void;

  activeSession: { startTime: number } | null;
  startSession: () => void;
  endSession: (ratings: Record<string, number>) => void;
  sessions: SessionRecord[];

  scans: ScanRecord[];
  addScan: (scan: Omit<ScanRecord, 'id' | 'date'>) => ScanRecord;

  stats: {
    mostUsedItem: string | null;
    highestRatedItem: string | null;
  };
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<LibraryItem[]>(initialItems);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [activeSession, setActiveSession] = useState<{ startTime: number } | null>(null);

  const checkoutItem = (id: string) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checkedOut: true } : it)));

  const returnItem = (id: string) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checkedOut: false } : it)));

  const startSession = () => setActiveSession({ startTime: Date.now() });

  const endSession = (ratings: Record<string, number>) => {
    if (!activeSession) return;
    const checkedOutIds = items.filter((it) => it.checkedOut).map((it) => it.id);
    const record: SessionRecord = {
      id: `session-${Date.now()}`,
      startTime: activeSession.startTime,
      endTime: Date.now(),
      itemIds: checkedOutIds,
      ratings,
    };
    setSessions((prev) => [...prev, record]);
    setActiveSession(null);
  };

  const addScan: StoreContextValue['addScan'] = (scan) => {
    const record: ScanRecord = { id: `scan-${Date.now()}`, date: Date.now(), ...scan };
    setScans((prev) => [...prev, record]);
    return record;
  };

  const stats = useMemo(() => {
    const usageCount: Record<string, number> = {};
    const ratingSum: Record<string, number> = {};
    const ratingCount: Record<string, number> = {};

    sessions.forEach((s) => {
      s.itemIds.forEach((id) => {
        usageCount[id] = (usageCount[id] ?? 0) + 1;
      });
      Object.entries(s.ratings).forEach(([id, rating]) => {
        ratingSum[id] = (ratingSum[id] ?? 0) + rating;
        ratingCount[id] = (ratingCount[id] ?? 0) + 1;
      });
    });

    const mostUsedItem = Object.keys(usageCount).sort((a, b) => usageCount[b] - usageCount[a])[0] ?? null;

    const avgRatings = Object.keys(ratingSum).map((id) => ({
      id,
      avg: ratingSum[id] / ratingCount[id],
    }));
    const highestRatedItem = avgRatings.sort((a, b) => b.avg - a.avg)[0]?.id ?? null;

    return { mostUsedItem, highestRatedItem };
  }, [sessions]);

  return (
    <StoreContext.Provider
      value={{
        items,
        checkoutItem,
        returnItem,
        activeSession,
        startSession,
        endSession,
        sessions,
        scans,
        addScan,
        stats,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}

export function itemName(items: LibraryItem[], id: string): string {
  return items.find((it) => it.id === id)?.name ?? id;
}
