import React, { useState, useEffect } from 'react';
import { LevelSimulationResult, PlayerProfileType } from '../game/types';
import { SimulationEngine } from '../game/Simulation';
import { getLevelConfig } from '../game/LevelConfig';
import { DifficultyEngine } from '../game/DifficultyEngine';

interface SimulationModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export const SimulationModal: React.FC<SimulationModalProps> = ({ isVisible, onClose }) => {
  const [selectedProfile, setSelectedProfile] = useState<PlayerProfileType>('expert');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [results, setResults] = useState<LevelSimulationResult[]>([]);

  useEffect(() => {
    if (isVisible && results.length === 0) {
      runSuite();
    }
  }, [isVisible]);

  const runSuite = () => {
    setIsRunning(true);
    setTimeout(() => {
      const simResults = SimulationEngine.runFullSuite(5);
      setResults(simResults);
      setIsRunning(false);
    }, 50);
  };

  if (!isVisible) return null;

  const filteredResults = results.filter(r => r.profile === selectedProfile);

  return (
    <div style={styles.overlay}>
      <div style={styles.modalContainer}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div>
            <h2 style={styles.modalTitle}>DETERMINISTIC SIMULATION SUITE</h2>
            <p style={styles.modalSubtitle}>20 Levels • 5 Layout Templates • 3 Deterministic Profiles</p>
          </div>

          <button onClick={onClose} style={styles.closeButton}>
            ✕
          </button>
        </div>

        {/* Profile Tabs */}
        <div style={styles.tabContainer}>
          {(['expert', 'average', 'beginner'] as PlayerProfileType[]).map(p => (
            <button
              key={p}
              onClick={() => setSelectedProfile(p)}
              style={{
                ...styles.tab,
                ...(selectedProfile === p ? styles.tabActive : {}),
              }}
            >
              <span style={{
                ...styles.tabText,
                ...(selectedProfile === p ? styles.tabTextActive : {}),
              }}>
                {p.toUpperCase()} PROFILE
              </span>
            </button>
          ))}
        </div>

        {/* Rerun simulation button */}
        <div style={styles.actionsRow}>
          <button onClick={runSuite} disabled={isRunning} style={styles.rerunButton}>
            {isRunning ? 'Running Simulations...' : '🔄 Rerun Deterministic Benchmark'}
          </button>
        </div>

        {/* Content Table */}
        {isRunning ? (
          <div style={styles.loadingContainer}>
            <p style={styles.loadingText}>Simulating 300 automated gameplays across 20 levels...</p>
          </div>
        ) : (
          <div style={styles.tableScrollView}>
            <div style={styles.tableHeader}>
              <span style={{ ...styles.colHeader, flex: 0.8 }}>Lvl</span>
              <span style={{ ...styles.colHeader, flex: 1.4 }}>Target Profile</span>
              <span style={{ ...styles.colHeader, flex: 1.2 }}>Success %</span>
              <span style={{ ...styles.colHeader, flex: 1.2 }}>Avg Add</span>
              <span style={{ ...styles.colHeader, flex: 1.2 }}>Avg Time</span>
              <span style={{ ...styles.colHeader, flex: 1.2 }}>Status</span>
            </div>

            {filteredResults.map(r => {
              const config = getLevelConfig(r.level);
              const isDrop = DifficultyEngine.isSawtoothResetLevel(r.level);

              return (
                <div
                  key={`${r.level}_${r.profile}`}
                  style={{
                    ...styles.tableRow,
                    ...(isDrop ? styles.rowSawtoothDrop : {}),
                  }}
                >
                  <span style={{ ...styles.cellText, flex: 0.8, fontWeight: 800 }}>
                    L{r.level} {isDrop ? '📉' : ''}
                  </span>
                  <span style={{ ...styles.cellSubtext, flex: 1.4 }}>
                    {config.targetCompletionTimeSec}s target
                  </span>
                  <span style={{ ...styles.cellText, flex: 1.2, color: r.successRate >= 95 ? '#10b981' : '#f59e0b' }}>
                    {r.successRate}%
                  </span>
                  <span style={{ ...styles.cellText, flex: 1.2 }}>
                    {r.avgAddRowsUsed} / {config.maxAddRows}
                  </span>
                  <span style={{ ...styles.cellText, flex: 1.2 }}>
                    {r.avgEstimatedTimeSec}s
                  </span>
                  <div style={{ flex: 1.2 }}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        ...(r.passesTarget ? styles.statusPass : styles.statusFail),
                      }}
                    >
                      {r.passesTarget ? 'PASS' : 'REVIEW'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    border: '1px solid #334155',
    width: '100%',
    maxWidth: 700,
    maxHeight: '90vh',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#f8fafc',
    letterSpacing: 0.5,
    margin: 0,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
    margin: 0,
  },
  closeButton: {
    backgroundColor: '#334155',
    color: '#f8fafc',
    width: 32,
    height: 32,
    borderRadius: 16,
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: 16,
    fontWeight: 700,
  },
  tabContainer: {
    display: 'flex',
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    padding: '8px 0',
    borderRadius: 8,
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  tabActive: {
    backgroundColor: '#2563eb',
  },
  tabText: {
    fontSize: 11,
    fontWeight: 800,
    color: '#64748b',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  actionsRow: {
    marginBottom: 12,
  },
  rerunButton: {
    width: '100%',
    backgroundColor: '#059669',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 700,
    padding: '10px 0',
    borderRadius: 10,
    border: 'none',
    cursor: 'pointer',
  },
  loadingContainer: {
    padding: 40,
    textAlign: 'center',
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
    fontSize: 13,
  },
  tableScrollView: {
    overflowY: 'auto',
    maxHeight: '400px',
  },
  tableHeader: {
    display: 'flex',
    borderBottom: '1px solid #334155',
    padding: '8px 0',
    marginBottom: 4,
  },
  colHeader: {
    fontSize: 11,
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
  },
  tableRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #0f172a',
  },
  rowSawtoothDrop: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  cellText: {
    fontSize: 13,
    color: '#f8fafc',
    fontWeight: 600,
  },
  cellSubtext: {
    fontSize: 11,
    color: '#94a3b8',
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 800,
    padding: '2px 6px',
    borderRadius: 4,
    display: 'inline-block',
  },
  statusPass: {
    backgroundColor: '#064e3b',
    color: '#34d399',
  },
  statusFail: {
    backgroundColor: '#78350f',
    color: '#fbbf24',
  },
};
