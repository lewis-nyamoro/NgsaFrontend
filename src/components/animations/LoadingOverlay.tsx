'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Box, Typography, Backdrop } from '@mui/material';
import { SpinnerLoader, PulseLoader, LogoLoader, BarLoader } from './PulseLoader';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  variant?: 'spinner' | 'pulse' | 'logo' | 'bar';
  fullScreen?: boolean;
  blur?: boolean;
}

export function LoadingOverlay({
  isLoading,
  message,
  variant = 'spinner',
  fullScreen = false,
  blur = true,
}: LoadingOverlayProps) {
  const renderLoader = () => {
    switch (variant) {
      case 'pulse':
        return <PulseLoader message={message} />;
      case 'logo':
        return <LogoLoader />;
      case 'bar':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <BarLoader width={200} />
            {message && (
              <Typography variant="body2" color="text.secondary">
                {message}
              </Typography>
            )}
          </Box>
        );
      default:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <SpinnerLoader size={48} />
            {message && (
              <Typography variant="body2" color="text.secondary">
                {message}
              </Typography>
            )}
          </Box>
        );
    }
  };

  if (fullScreen) {
    return (
      <AnimatePresence>
        {isLoading && (
          <Backdrop
            open={true}
            sx={{
              zIndex: 9999,
              backgroundColor: blur ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: blur ? 'blur(4px)' : 'none',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {renderLoader()}
            </motion.div>
          </Backdrop>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: blur ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: blur ? 'blur(2px)' : 'none',
            zIndex: 10,
            borderRadius: 'inherit',
          }}
        >
          {renderLoader()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PageLoadingProps {
  message?: string;
  height?: string | number;
}

export function PageLoading({ message = 'Chargement...', height = '60vh' }: PageLoadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        gap: 16,
      }}
    >
      <LogoLoader />
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        </motion.div>
      )}
    </motion.div>
  );
}

interface ContentLoadingProps {
  isLoading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function ContentLoading({ isLoading, children, fallback }: ContentLoadingProps) {
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {fallback || (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <SpinnerLoader />
            </Box>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ButtonLoadingProps {
  isLoading: boolean;
  children: React.ReactNode;
  loadingText?: string;
}

export function ButtonContent({ isLoading, children, loadingText }: ButtonLoadingProps) {
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.span
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <SpinnerLoader size={16} color="currentColor" thickness={2} />
          {loadingText || 'Chargement...'}
        </motion.span>
      ) : (
        <motion.span
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
