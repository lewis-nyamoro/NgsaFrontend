'use client';

import { useState, useCallback } from 'react';

export interface UseModalReturn<T = unknown> {
  isOpen: boolean;
  data: T | null;
  open: (data?: T) => void;
  close: () => void;
  toggle: () => void;
}

export function useModal<T = unknown>(initialOpen = false): UseModalReturn<T> {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [data, setData] = useState<T | null>(null);

  const open = useCallback((newData?: T) => {
    setData(newData ?? null);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // Delay clearing data to allow for exit animations
    setTimeout(() => setData(null), 300);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return { isOpen, data, open, close, toggle };
}

// Multi-modal hook for managing multiple modals
export interface ModalState {
  [key: string]: {
    isOpen: boolean;
    data: unknown;
  };
}

export function useModals<T extends string>(modalNames: T[]) {
  const initialState = modalNames.reduce((acc, name) => {
    acc[name] = { isOpen: false, data: null };
    return acc;
  }, {} as Record<T, { isOpen: boolean; data: unknown }>);

  const [modals, setModals] = useState(initialState);

  const openModal = useCallback((name: T, data?: unknown) => {
    setModals((prev) => ({
      ...prev,
      [name]: { isOpen: true, data: data ?? null },
    }));
  }, []);

  const closeModal = useCallback((name: T) => {
    setModals((prev) => ({
      ...prev,
      [name]: { isOpen: false, data: null },
    }));
  }, []);

  const closeAll = useCallback(() => {
    setModals(initialState);
  }, [initialState]);

  const isOpen = useCallback((name: T) => modals[name]?.isOpen ?? false, [modals]);
  const getData = useCallback((name: T) => modals[name]?.data, [modals]);

  return {
    modals,
    openModal,
    closeModal,
    closeAll,
    isOpen,
    getData,
  };
}
