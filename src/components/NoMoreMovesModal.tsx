import React from 'react';

interface NoMoreMovesModalProps {
  isVisible: boolean;
  level: number;
  onRetryLevel: () => void;
  onRestartGame: () => void;
}

export const NoMoreMovesModal: React.FC<NoMoreMovesModalProps> = ({
  isVisible,
  level,
  onRetryLevel,
  onRestartGame,
}) => {
  if (!isVisible) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modalContainer}>
        <div style={styles.iconContainer}>⚠️</div>
        <h2 style={styles.title}>No More Moves</h2>
        <p style={styles.description}>
          You have used all Add Rows and there are no legal matches remaining.
        </p>

        <div style={styles.buttonRow}>
          <button onClick={onRetryLevel} style={styles.retryButton}>
            ↺ Retry Level {level}
          </button>
          <button onClick={onRestartGame} style={styles.restartButton}>
            🔄 Restart Game
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(9, 13, 22, 0.88)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 2000,
  },
  modalContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    border: '1px solid #ef4444',
    width: '100%',
    maxWidth: 420,
    padding: 24,
    textAlign: 'center',
    boxShadow: '0 10px 25px rgba(239, 68, 68, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  iconContainer: {
    fontSize: 40,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f8fafc',
    margin: '0 0 8px 0',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 1.5,
    margin: '0 0 20px 0',
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
  },
  retryButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 800,
    padding: '12px 16px',
    borderRadius: 10,
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)',
  },
  restartButton: {
    flex: 1,
    backgroundColor: '#334155',
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 800,
    padding: '12px 16px',
    borderRadius: 10,
    border: 'none',
    cursor: 'pointer',
  },
};
