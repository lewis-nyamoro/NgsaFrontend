'use client';

import { useState, useCallback } from 'react';

export interface UseCrudReturn<T> {
  items: T[];
  setItems: (items: T[]) => void;
  add: (item: T) => void;
  update: (id: string | number, updates: Partial<T>) => void;
  remove: (id: string | number) => void;
  getById: (id: string | number) => T | undefined;
  reset: () => void;
}

export function useCrud<T extends { id: string | number }>(
  initialItems: T[] = []
): UseCrudReturn<T> {
  const [items, setItems] = useState<T[]>(initialItems);

  const add = useCallback((item: T) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const update = useCallback((id: string | number, updates: Partial<T>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const remove = useCallback((id: string | number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const getById = useCallback(
    (id: string | number) => items.find((item) => item.id === id),
    [items]
  );

  const reset = useCallback(() => {
    setItems(initialItems);
  }, [initialItems]);

  return {
    items,
    setItems,
    add,
    update,
    remove,
    getById,
    reset,
  };
}
