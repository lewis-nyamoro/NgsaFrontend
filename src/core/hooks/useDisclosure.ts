/**
 * @fileoverview Disclosure Hook
 * Hook for managing open/close state (modals, drawers, etc.)
 */

import { useState, useCallback, useMemo } from 'react';

export interface UseDisclosureReturn {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setIsOpen: (value: boolean) => void;
}

/**
 * Hook for managing disclosure state (modals, drawers, menus)
 */
export function useDisclosure(initialState: boolean = false): UseDisclosureReturn {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return useMemo(
    () => ({
      isOpen,
      open,
      close,
      toggle,
      setIsOpen,
    }),
    [isOpen, open, close, toggle]
  );
}

/**
 * Hook for managing multiple disclosures
 */
export function useDisclosures<T extends string>(
  keys: T[],
  initialStates?: Partial<Record<T, boolean>>
): Record<T, UseDisclosureReturn> & {
  closeAll: () => void;
  openOnly: (key: T) => void;
} {
  const [states, setStates] = useState<Record<T, boolean>>(() => {
    const initial = {} as Record<T, boolean>;
    keys.forEach((key) => {
      initial[key] = initialStates?.[key] ?? false;
    });
    return initial;
  });

  const disclosures = useMemo(() => {
    const result = {} as Record<T, UseDisclosureReturn>;

    keys.forEach((key) => {
      result[key] = {
        isOpen: states[key],
        open: () => setStates((prev) => ({ ...prev, [key]: true })),
        close: () => setStates((prev) => ({ ...prev, [key]: false })),
        toggle: () => setStates((prev) => ({ ...prev, [key]: !prev[key] })),
        setIsOpen: (value: boolean) => setStates((prev) => ({ ...prev, [key]: value })),
      };
    });

    return result;
  }, [keys, states]);

  const closeAll = useCallback(() => {
    setStates((prev) => {
      const newState = { ...prev };
      keys.forEach((key) => {
        newState[key] = false;
      });
      return newState;
    });
  }, [keys]);

  const openOnly = useCallback(
    (key: T) => {
      setStates((prev) => {
        const newState = { ...prev };
        keys.forEach((k) => {
          newState[k] = k === key;
        });
        return newState;
      });
    },
    [keys]
  );

  return {
    ...disclosures,
    closeAll,
    openOnly,
  };
}

/**
 * Hook for modal with data
 */
export function useModalWithData<T = unknown>(): {
  isOpen: boolean;
  data: T | null;
  open: (data: T) => void;
  close: () => void;
  setData: (data: T | null) => void;
} {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<T | null>(null);

  const open = useCallback((newData: T) => {
    setData(newData);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // Delay clearing data to allow for exit animations
    setTimeout(() => setData(null), 300);
  }, []);

  return {
    isOpen,
    data,
    open,
    close,
    setData,
  };
}

/**
 * Hook for confirmation dialog
 */
export function useConfirmDialog<T = unknown>(): {
  isOpen: boolean;
  data: T | null;
  confirm: (data: T) => Promise<boolean>;
  close: () => void;
  handleConfirm: () => void;
  handleCancel: () => void;
} {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<T | null>(null);
  const [resolveRef, setResolveRef] = useState<((value: boolean) => void) | null>(null);

  const confirm = useCallback((newData: T): Promise<boolean> => {
    setData(newData);
    setIsOpen(true);

    return new Promise((resolve) => {
      setResolveRef(() => resolve);
    });
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setData(null);
    setResolveRef(null);
  }, []);

  const handleConfirm = useCallback(() => {
    resolveRef?.(true);
    close();
  }, [resolveRef, close]);

  const handleCancel = useCallback(() => {
    resolveRef?.(false);
    close();
  }, [resolveRef, close]);

  return {
    isOpen,
    data,
    confirm,
    close,
    handleConfirm,
    handleCancel,
  };
}
