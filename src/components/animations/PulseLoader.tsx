'use client';

import { motion } from 'framer-motion';
import { Box, Typography } from '@mui/material';

interface PulseLoaderProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  message?: string;
}

export function PulseLoader({
  size = 'medium',
  color = '#3385F0',
  message,
}: PulseLoaderProps) {
  const dotSize = size === 'small' ? 8 : size === 'large' ? 14 : 10;
  const gap = size === 'small' ? 6 : size === 'large' ? 10 : 8;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', gap: `${gap}px` }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              backgroundColor: color,
            }}
          />
        ))}
      </Box>
      {message && (
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );
}

interface SpinnerLoaderProps {
  size?: number;
  color?: string;
  thickness?: number;
}

export function SpinnerLoader({
  size = 40,
  color = '#3385F0',
  thickness = 3,
}: SpinnerLoaderProps) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: `${thickness}px solid transparent`,
        borderTopColor: color,
        borderRightColor: color,
      }}
    />
  );
}

interface BarLoaderProps {
  width?: number | string;
  height?: number;
  color?: string;
}

export function BarLoader({
  width = 200,
  height = 4,
  color = '#3385F0',
}: BarLoaderProps) {
  return (
    <Box
      sx={{
        width,
        height,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: height / 2,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <motion.div
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '50%',
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </Box>
  );
}

export function LogoLoader({ size = 60 }: { size?: number }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
      }}
    >
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <Box
          sx={{
            width: size,
            height: size,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #3385F0 0%, #1a5dc9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: size * 0.4,
          }}
        >
          N
        </Box>
      </motion.div>
      <BarLoader width={100} />
    </Box>
  );
}
