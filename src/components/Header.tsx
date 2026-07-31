import React from 'react';
import { LevelConfig } from '../game/types';
import { DifficultyEngine } from '../game/DifficultyEngine';

interface HeaderProps {
  level: number;
  attemptIndex: number;
  config: LevelConfig;
  score: number;
  addRowsUsed: number;
  maxAddRows: number;
  failedAddRows: number;
}

export const Header: React.FC<HeaderProps> = ({
  level,
  attemptIndex,
  config,
  score,
  addRowsUsed,
  maxAddRows,
}) => {
  const addRowsLeft = maxAddRows - addRowsUsed;
  const diffLabel = DifficultyEngine.getDifficultyLabel(level);
  const isSawtoothDrop = DifficultyEngine.isSawtoothResetLevel(level);

  return (
    <div style={styles.container}>
      <div style={styles.row}>
        <div>
          <h1 style={styles.title}>LEVEL {level}</h1>
          <p style={styles.subtitle}>
            Attempt #{attemptIndex + 1} • <span style={{ color: '#38bdf8' }}>{diffLabel}</span>
            {isSawtoothDrop ? ' 📉 (Sawtooth Reset)' : ''}
          </p>
        </div>

        <div style={styles.scoreContainer}>
          <span style={styles.scoreLabel}>SCORE</span>
          <span style={styles.scoreValue}>{score}</span>
        </div>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.badge}>
          <span style={styles.badgeLabel}>Match Density</span>
          <span style={styles.badgeValue}>{Math.round(config.matchDensity * 100)}%</span>
        </div>

        <div style={styles.badge}>
          <span style={styles.badgeLabel}>Decoy Ratio</span>
          <span style={styles.badgeValue}>{Math.round(config.decoyRatio * 100)}%</span>
        </div>

        <div style={styles.badge}>
          <span style={styles.badgeLabel}>Add Rows Left</span>
          <span style={{ ...styles.badgeValue, color: addRowsLeft === 0 ? '#ef4444' : '#10b981' }}>
            {addRowsLeft} / {maxAddRows}
          </span>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    border: '1px solid #334155',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    color: '#f8fafc',
    letterSpacing: 0.5,
    margin: 0,
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
    margin: 0,
  },
  scoreContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: '#64748b',
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: 800,
    color: '#f59e0b',
  },
  statsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: '6px 8px',
    borderRadius: 8,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  badgeLabel: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 2,
  },
  badgeValue: {
    fontSize: 13,
    fontWeight: 700,
    color: '#e2e8f0',
  },
};
