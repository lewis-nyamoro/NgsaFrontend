'use client';

/**
 * Composant Toaster pour les notifications SSE
 */

import React from 'react';
import { Toaster } from 'react-hot-toast';

interface NotificationToasterProps {
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

export function NotificationToaster({ position = 'top-right' }: NotificationToasterProps) {
  return (
    <Toaster
      position={position}
      toastOptions={{
        duration: 5000,
        style: {
          background: '#333',
          color: '#fff',
          padding: '16px',
          borderRadius: '8px',
          maxWidth: '400px',
        },
        success: {
          duration: 5000,
          iconTheme: {
            primary: '#4caf50',
            secondary: '#fff',
          },
          style: {
            background: '#1e3a2f',
            color: '#fff',
            border: '1px solid #4caf50',
          },
        },
        error: {
          duration: 6000,
          iconTheme: {
            primary: '#f44336',
            secondary: '#fff',
          },
          style: {
            background: '#3a1e1e',
            color: '#fff',
            border: '1px solid #f44336',
          },
        },
      }}
    />
  );
}

export default NotificationToaster;
