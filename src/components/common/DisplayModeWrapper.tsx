/**
 * @fileoverview Display Mode Wrapper Component
 * Conditionally renders children based on the current display mode
 * Makes it easy to show/hide content based on user preference
 */

'use client';

import { ReactNode } from 'react';
import { Box, Collapse, Fade } from '@mui/material';
import { useDisplayMode } from '@/hooks/useDisplayMode';
import { DisplayMode } from '@/store/slices/uiSlice';

// ============================================
// TYPES
// ============================================

interface DisplayModeWrapperProps {
  children: ReactNode;
  /** Which mode(s) to show this content in */
  showIn: DisplayMode | 'both';
  /** Animation type when showing/hiding */
  animation?: 'none' | 'fade' | 'collapse';
  /** Duration of animation in ms */
  duration?: number;
}

// ============================================
// COMPONENT
// ============================================

export function DisplayModeWrapper({ 
  children, 
  showIn, 
  animation = 'fade',
  duration = 200 
}: DisplayModeWrapperProps) {
  const { showIf } = useDisplayMode();
  const shouldShow = showIf(showIn);

  if (animation === 'none') {
    return shouldShow ? <>{children}</> : null;
  }

  if (animation === 'collapse') {
    return (
      <Collapse in={shouldShow} timeout={duration}>
        {children}
      </Collapse>
    );
  }

  // Default: fade
  return (
    <Fade in={shouldShow} timeout={duration}>
      <Box sx={{ display: shouldShow ? 'block' : 'none' }}>
        {children}
      </Box>
    </Fade>
  );
}

// ============================================
// SHORTHAND COMPONENTS
// ============================================

/** Only visible in Full mode */
export function FullModeOnly({ 
  children, 
  animation = 'fade' 
}: { 
  children: ReactNode; 
  animation?: 'none' | 'fade' | 'collapse';
}) {
  return (
    <DisplayModeWrapper showIn="full" animation={animation}>
      {children}
    </DisplayModeWrapper>
  );
}

/** Only visible in Essential mode */
export function EssentialModeOnly({ 
  children, 
  animation = 'fade' 
}: { 
  children: ReactNode; 
  animation?: 'none' | 'fade' | 'collapse';
}) {
  return (
    <DisplayModeWrapper showIn="essential" animation={animation}>
      {children}
    </DisplayModeWrapper>
  );
}

export default DisplayModeWrapper;
