'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

interface NavigationLoaderProps {
  children: React.ReactNode;
}

export function NavigationLoader({ children }: NavigationLoaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      setIsLoading(true);
      setProgress(0);
      
      // Animate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 15;
        });
      }, 100);

      const timer = setTimeout(() => {
        setProgress(100);
        setTimeout(() => {
          setIsLoading(false);
          setProgress(0);
        }, 200);
      }, 400);

      prevPathname.current = pathname;

      return () => {
        clearTimeout(timer);
        clearInterval(progressInterval);
      };
    }
  }, [pathname]);

  return (
    <Box sx={{ position: 'relative', minHeight: '100%' }}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
              height: 3,
              backgroundColor: 'rgba(51, 133, 240, 0.2)',
            }}
          >
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #3385F0 0%, #1a5dc9 50%, #3385F0 100%)',
                backgroundSize: '200% 100%',
                boxShadow: '0 0 10px rgba(51, 133, 240, 0.5)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {children}
      </motion.div>
    </Box>
  );
}

export default NavigationLoader;
