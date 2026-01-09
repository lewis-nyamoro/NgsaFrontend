/**
 * @fileoverview useDisplayMode Hook
 * Custom hook for accessing and managing display mode throughout the app
 * Provides easy access to mode state and helper functions
 */

import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { 
  toggleDisplayMode, 
  setDisplayMode,
  selectDisplayMode, 
  selectIsEssentialMode, 
  selectIsFullMode,
  DisplayMode 
} from '@/store/slices/uiSlice';

// ============================================
// HOOK
// ============================================

export function useDisplayMode() {
  const dispatch = useAppDispatch();
  const displayMode = useAppSelector(selectDisplayMode);
  const isEssential = useAppSelector(selectIsEssentialMode);
  const isFull = useAppSelector(selectIsFullMode);

  return {
    // Current mode
    displayMode,
    isEssential,
    isFull,
    
    // Actions
    toggle: () => dispatch(toggleDisplayMode()),
    setMode: (mode: DisplayMode) => dispatch(setDisplayMode(mode)),
    setEssential: () => dispatch(setDisplayMode('essential')),
    setFull: () => dispatch(setDisplayMode('full')),
    
    // Helper for conditional rendering
    // Usage: showIf('full') or showIf('essential') or showIf('both')
    showIf: (mode: DisplayMode | 'both') => {
      if (mode === 'both') return true;
      return displayMode === mode;
    },
    
    // Helper for conditional class names
    // Returns empty string in essential mode for elements that should be hidden
    essentialClass: (className: string) => isEssential ? '' : className,
  };
}

export default useDisplayMode;
