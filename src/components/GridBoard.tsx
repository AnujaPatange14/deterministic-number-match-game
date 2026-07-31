import React from 'react';
import { Cell, MatchDirection } from '../game/types';
import { GRID_COLUMNS } from '../game/utils';

interface GridBoardProps {
  cells: Cell[];
  selectedCellId: string | null;
  matchedPairIds: string[];
  invalidPairIds: string[];
  matchDirection: MatchDirection | null;
  onCellPress: (cell: Cell) => void;
}

export const GridBoard: React.FC<GridBoardProps> = ({
  cells,
  selectedCellId,
  matchedPairIds,
  invalidPairIds,
  matchDirection,
  onCellPress,
}) => {
  // Group cells into rows of 9 columns
  const rows: Cell[][] = [];
  cells.forEach(cell => {
    if (!rows[cell.row]) {
      rows[cell.row] = [];
    }
    rows[cell.row][cell.col] = cell;
  });

  const getDirectionBadge = (dir: MatchDirection) => {
    switch (dir) {
      case 'horizontal': return '↔ HORIZONTAL MATCH';
      case 'vertical': return '↕ VERTICAL MATCH';
      case 'diagonal-right':
      case 'diagonal-left': return '⤢ DIAGONAL MATCH';
      case 'wraparound': return '↩ WRAP-AROUND MATCH';
      default: return 'MATCH';
    }
  };

  return (
    <div style={styles.container}>
      {/* Direction Feedback Banner */}
      {matchDirection && (
        <div style={styles.directionBanner}>
          <span style={styles.directionText}>{getDirectionBadge(matchDirection)}</span>
        </div>
      )}

      {rows.map((rowCells, rIdx) => (
        <div key={`row_${rIdx}`} style={styles.row}>
          {Array.from({ length: GRID_COLUMNS }).map((_, cIdx) => {
            const cell = rowCells ? rowCells[cIdx] : undefined;

            if (!cell) {
              return <div key={`empty_${rIdx}_${cIdx}`} style={styles.emptySlot} />;
            }

            const isSelected = selectedCellId === cell.id;
            const isMatched = matchedPairIds.includes(cell.id);
            const isInvalid = invalidPairIds.includes(cell.id);

            let cellStyle = { ...styles.cell };
            if (cell.isCleared) {
              cellStyle = { ...cellStyle, ...styles.cellClearedSlot };
            } else if (isMatched) {
              cellStyle = { ...cellStyle, ...styles.cellMatched };
            } else if (isSelected) {
              cellStyle = { ...cellStyle, ...styles.cellSelected };
            } else if (isInvalid) {
              cellStyle = { ...cellStyle, ...styles.cellInvalid };
            }

            return (
              <button
                key={cell.id}
                disabled={cell.isCleared}
                onClick={() => onCellPress(cell)}
                style={cellStyle}
              >
                {!cell.isCleared && (
                  <span
                    style={{
                      ...styles.cellText,
                      ...(isSelected ? styles.cellTextSelected : {}),
                      ...(isMatched ? styles.cellTextMatched : {}),
                    }}
                  >
                    {cell.value}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 12,
    border: '1px solid #1e293b',
    width: '100%',
    boxSizing: 'border-box',
    position: 'relative',
  },
  directionBanner: {
    backgroundColor: '#064e3b',
    border: '1px solid #10b981',
    borderRadius: 8,
    padding: '4px 8px',
    marginBottom: 8,
    textAlign: 'center',
    boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)',
  },
  directionText: {
    fontSize: 11,
    fontWeight: 800,
    color: '#34d399',
    letterSpacing: 0.5,
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  emptySlot: {
    flex: 1,
    aspectRatio: '1',
    margin: '0 3px',
  },
  cell: {
    flex: 1,
    aspectRatio: '1',
    margin: '0 3px',
    backgroundColor: '#1e293b',
    borderRadius: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    border: '2px solid #334155',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.15s ease',
  },
  cellClearedSlot: {
    backgroundColor: '#090d16',
    border: '1px dashed #334155',
    opacity: 0.5,
    cursor: 'default',
  },
  cellSelected: {
    backgroundColor: '#1d4ed8',
    borderColor: '#60a5fa',
    boxShadow: '0 0 14px rgba(59, 130, 246, 0.9)',
    transform: 'scale(1.06)',
  },
  cellMatched: {
    backgroundColor: '#064e3b',
    borderColor: '#10b981',
    boxShadow: '0 0 14px rgba(16, 185, 129, 0.9)',
    transform: 'scale(1.08)',
  },
  cellInvalid: {
    backgroundColor: '#7f1d1d',
    borderColor: '#ef4444',
    boxShadow: '0 0 10px rgba(239, 68, 68, 0.8)',
  },
  cellText: {
    fontSize: 20,
    fontWeight: 800,
    color: '#f8fafc',
  },
  cellTextSelected: {
    fontSize: 22,
    fontWeight: 800,
    color: '#ffffff',
  },
  cellTextMatched: {
    fontSize: 22,
    fontWeight: 800,
    color: '#34d399',
  },
};
