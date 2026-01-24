'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { Paper, PaperProps } from '@mui/material';

interface AnimatedCardProps {
  children: ReactNode;
  delay?: number;
  hover?: boolean;
  className?: string;
}

export function AnimatedCard({
  children,
  delay = 0,
  hover = true,
  className,
  ...props
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      whileHover={hover ? { 
        y: -4,
        transition: { duration: 0.2, ease: 'easeOut' }
      } : undefined}
      whileTap={hover ? { scale: 0.995 } : undefined}
      transition={{
        duration: 0.4,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedPaperProps {
  children: ReactNode;
  delay?: number;
  hover?: boolean;
  sx?: PaperProps['sx'];
  elevation?: number;
}

export function AnimatedPaper({
  children,
  delay = 0,
  hover = true,
  sx,
  elevation = 1,
}: AnimatedPaperProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      whileHover={hover ? { 
        y: -4,
        transition: { duration: 0.2, ease: 'easeOut' }
      } : undefined}
      transition={{
        duration: 0.4,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      <Paper
        elevation={elevation}
        sx={{
          transition: 'box-shadow 0.2s ease-out',
          '&:hover': hover ? { boxShadow: '0 12px 40px rgba(0,0,0,0.12)' } : undefined,
          ...sx
        }}
      >
        {children}
      </Paper>
    </motion.div>
  );
}

export function HoverCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ 
        y: -6,
        transition: { duration: 0.25, ease: 'easeOut' }
      }}
      whileTap={{ scale: 0.98 }}
      className={className}
      style={{ cursor: 'pointer' }}
    >
      {children}
    </motion.div>
  );
}

export function ClickableCard({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ 
        scale: 1.02,
        transition: { duration: 0.2, ease: 'easeOut' }
      }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={className}
      style={{ cursor: 'pointer' }}
    >
      {children}
    </motion.div>
  );
}
