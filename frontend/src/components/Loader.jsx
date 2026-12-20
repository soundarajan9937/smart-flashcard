import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ text = 'Loading...', size = 32 }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        gap: '1rem',
      }}
    >
      <Loader2
        size={size}
        style={{
          color: '#4f46e5',
          animation: 'spin 1s linear infinite',
        }}
      />
      {text && (
        <p style={{ fontSize: '0.92rem', color: '#64748b', fontWeight: 500 }}>
          {text}
        </p>
      )}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loader;

