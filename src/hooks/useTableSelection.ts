'use client';

import { useState, useCallback, useMemo } from 'react';

export interface UseTableSelectionReturn<T> {
  selectedIds: (string | number)[];
  selectedItems: T[];
  isSelected: (id: string | number) => boolean;
  isAllSelected: boolean;
  isSomeSelected: boolean;
  select: (id: string | number) => void;
  deselect: (id: string | number) => void;
  toggle: (id: string | number) => void;
  selectAll: () => void;
  deselectAll: () => void;
  toggleAll: () => void;
  setSelection: (ids: (string | number)[]) => void;
}

export function useTableSelection<T>(
  items: T[],
  keyExtractor: (item: T) => string | number
): UseTableSelectionReturn<T> {
  const [selectedIds, setSelectedIds] = useState<(string | number)[]>([]);

  const allIds = useMemo(() => items.map(keyExtractor), [items, keyExtractor]);

  const isSelected = useCallback(
    (id: string | number) => selectedIds.includes(id),
    [selectedIds]
  );

  const isAllSelected = useMemo(
    () => items.length > 0 && selectedIds.length === items.length,
    [items.length, selectedIds.length]
  );

  const isSomeSelected = useMemo(
    () => selectedIds.length > 0 && selectedIds.length < items.length,
    [items.length, selectedIds.length]
  );

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(keyExtractor(item))),
    [items, selectedIds, keyExtractor]
  );

  const select = useCallback((id: string | number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const deselect = useCallback((id: string | number) => {
    setSelectedIds((prev) => prev.filter((i) => i !== id));
  }, []);

  const toggle = useCallback((id: string | number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(allIds);
  }, [allIds]);

  const deselectAll = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const toggleAll = useCallback(() => {
    setSelectedIds((prev) => (prev.length === allIds.length ? [] : allIds));
  }, [allIds]);

  const setSelection = useCallback((ids: (string | number)[]) => {
    setSelectedIds(ids);
  }, []);

  return {
    selectedIds,
    selectedItems,
    isSelected,
    isAllSelected,
    isSomeSelected,
    select,
    deselect,
    toggle,
    selectAll,
    deselectAll,
    toggleAll,
    setSelection,
  };
}
