'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('[Global Error]', error);
  }, [error]);

  return (
    <html lang="fr">
      <body>
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '24px',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          }}
        >
          {/* Icône d'erreur */}
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 32,
              boxShadow: '0 20px 40px rgba(238, 90, 90, 0.3)',
            }}
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>

          {/* Titre */}
          <h1
            style={{
              fontSize: '2rem',
              fontWeight: 700,
              color: '#1a1a2e',
              margin: '0 0 16px 0',
            }}
          >
            Erreur Critique
          </h1>

          {/* Description */}
          <p
            style={{
              fontSize: '1rem',
              color: '#666',
              maxWidth: 400,
              margin: '0 0 24px 0',
              lineHeight: 1.6,
            }}
          >
            Une erreur critique s&apos;est produite. L&apos;application doit être rechargée.
          </p>

          {/* Code d'erreur */}
          {error.digest && (
            <p
              style={{
                fontSize: '0.75rem',
                color: '#999',
                fontFamily: 'monospace',
                marginBottom: 24,
              }}
            >
              Code: {error.digest}
            </p>
          )}

          {/* Boutons */}
          <div style={{ display: 'flex', gap: 16 }}>
            <button
              onClick={reset}
              style={{
                padding: '12px 24px',
                fontSize: '1rem',
                fontWeight: 600,
                color: 'white',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 14px rgba(102, 126, 234, 0.4)';
              }}
            >
              Recharger l&apos;application
            </button>
          </div>

          {/* Footer */}
          <p
            style={{
              fontSize: '0.75rem',
              color: '#aaa',
              marginTop: 48,
            }}
          >
            NGSA - Gestion Autonome d&apos;Entreprise
          </p>
        </div>
      </body>
    </html>
  );
}
