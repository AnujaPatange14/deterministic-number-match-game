import React from 'react';

interface ControlsProps {
  level: number;
  attemptIndex: number;
  addRowsUsed: number;
  maxAddRows: number;
  isCompleted: boolean;
  maxUnlockedLevel: number;
  onAddRow: () => void;
  onRestart: () => void;
  onChangeLevel: (newLevel: number) => void;
  onChangeAttempt: (newAttempt: number) => void;
  onOpenSimulation: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  level,
  attemptIndex,
  addRowsUsed,
  maxAddRows,
  isCompleted,
  maxUnlockedLevel,
  onAddRow,
  onRestart,
  onChangeLevel,
  onChangeAttempt,
  onOpenSimulation,
}) => {
  const canAddRow = addRowsUsed < maxAddRows;
  // Next level is locked unless current level is completed OR next level is already unlocked
  const canGoNextLevel = level < maxUnlockedLevel || (level < 20 && isCompleted);

  return (
    <div style={styles.container}>
      {/* Primary Action Button: Add Row (+) */}
      <button
        disabled={!canAddRow}
        onClick={onAddRow}
        style={{
          ...styles.addRowButton,
          ...(!canAddRow ? styles.buttonDisabled : {}),
        }}
      >
        ➕ ADD ROW ({maxAddRows - addRowsUsed} Left)
      </button>

      {/* Sub-controls row */}
      <div style={styles.row}>
        <button
          disabled={level <= 1}
          onClick={() => onChangeLevel(level - 1)}
          style={{
            ...styles.smallButton,
            ...(level <= 1 ? styles.buttonDisabled : {}),
          }}
        >
          ◀ Level {level - 1}
        </button>

        <button onClick={() => onChangeAttempt((attemptIndex + 1) % 5)} style={styles.smallButton}>
          🔄 Attempt #{attemptIndex + 1}
        </button>

        <button
          disabled={!canGoNextLevel}
          onClick={() => onChangeLevel(level + 1)}
          title={!canGoNextLevel ? 'Clear current level to unlock next level!' : ''}
          style={{
            ...styles.smallButton,
            ...(!canGoNextLevel ? styles.buttonDisabled : {}),
          }}
        >
          Level {level + 1} {canGoNextLevel ? '▶' : '🔒'}
        </button>
      </div>

      <div style={styles.row}>
        <button onClick={onRestart} style={{ ...styles.secondaryButton, flex: 1 }}>
          ↺ Restart Level
        </button>

        <button onClick={onOpenSimulation} style={{ ...styles.simButton, flex: 1.5 }}>
          📊 Run Simulation Suite
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    marginTop: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    width: '100%',
  },
  addRowButton: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 800,
    padding: '14px 0',
    borderRadius: 12,
    border: 'none',
    cursor: 'pointer',
    letterSpacing: 0.5,
    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)',
    width: '100%',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
  },
  smallButton: {
    flex: 1,
    backgroundColor: '#1e293b',
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: 700,
    padding: '10px 0',
    borderRadius: 8,
    border: '1px solid #334155',
    cursor: 'pointer',
  },
  secondaryButton: {
    backgroundColor: '#334155',
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: 700,
    padding: '10px 0',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
  },
  simButton: {
    backgroundColor: '#059669',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 800,
    padding: '10px 0',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
  },
  buttonDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
};
