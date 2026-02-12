'use client';

/**
 * @fileoverview Composant Toast pour les notifications
 * Design inspiré iOS 26 - glassmorphism, coins pill, blur
 */

import React from 'react';
import { Notification } from './types';

interface NotificationToastProps {
  notification: Notification;
  visible?: boolean;
  onClose?: () => void;
  onOpenPanel?: () => void;
}

export default function NotificationToast({ notification, visible = true, onClose, onOpenPanel }: NotificationToastProps) {
  const data = notification.data;

  // Gérer le clic sur le toast pour ouvrir le panel
  const handleToastClick = () => {
    onClose?.(); // Fermer le toast
    onOpenPanel?.(); // Ouvrir le panel de notifications
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px 12px 12px',
        minWidth: '340px',
        maxWidth: '400px',
        background: 'rgba(255, 255, 255, 0.72)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        borderRadius: '22px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12), 0 0 0 0.5px rgba(0, 0, 0, 0.08)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
        animation: visible 
          ? 'iosSlideIn 0.35s cubic-bezier(0.32, 0.72, 0, 1) forwards'
          : 'iosSlideOut 0.3s cubic-bezier(0.32, 0, 0.67, 0) forwards',
      }}
    >
      {/* App Icon - Style iOS */}
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          background: 'linear-gradient(180deg, #5E5CE6 0%, #4B48D6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 8px rgba(94, 92, 230, 0.3)',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
          <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13zM6 20V4h5v7h7v9H6z" />
        </svg>
      </div>

      {/* Contenu principal */}
      <div 
        style={{ flex: 1, minWidth: 0, overflow: 'hidden', cursor: 'pointer' }} 
        onClick={handleToastClick}
      >
        {/* Header: App name + timestamp */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '2px',
          }}
        >
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'rgba(0, 0, 0, 0.85)',
              letterSpacing: '-0.01em',
            }}
          >
            NGSA
          </span>
          <span
            style={{
              fontSize: '12px',
              color: 'rgba(0, 0, 0, 0.4)',
              fontWeight: 400,
            }}
          >
            maintenant
          </span>
        </div>

        {/* Titre */}
        <div
          style={{
            fontSize: '15px',
            fontWeight: 600,
            color: 'rgba(0, 0, 0, 0.9)',
            marginBottom: '2px',
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
          }}
        >
          {notification.title}
        </div>

        {/* Message */}
        <div
          style={{
            fontSize: '15px',
            fontWeight: 400,
            color: 'rgba(0, 0, 0, 0.55)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
          }}
        >
          {(data as any)?.sharedBy} · {(data as any)?.documentName}
        </div>
      </div>

      {/* Bouton fermer - toujours visible */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          border: 'none',
          background: 'rgba(0, 0, 0, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'all 0.15s ease',
          marginLeft: '4px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(0, 0, 0, 0.15)';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        aria-label="Fermer"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="rgba(0, 0, 0, 0.6)">
          <path d="M11 4.27L9.73 3 7 5.73 4.27 3 3 4.27 5.73 7 3 9.73 4.27 11 7 8.27 9.73 11 11 9.73 8.27 7z" />
        </svg>
      </button>

      {/* Styles pour les animations iOS */}
      <style>{`
        @keyframes iosSlideIn {
          0% {
            opacity: 0;
            transform: translateY(-100%) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes iosSlideOut {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
          }
        }
      `}</style>
    </div>
  );
}
