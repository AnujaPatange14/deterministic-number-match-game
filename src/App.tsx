import React, { useState, useEffect } from 'react';
import { Cell, LevelConfig, MatchDirection } from './game/types';
import { getLevelConfig } from './game/LevelConfig';
import { BoardGenerator } from './game/BoardGenerator';
import { MatchFinder } from './game/MatchFinder';
import { AddRowEngine } from './game/AddRowEngine';
import { RescueEngine } from './game/RescueEngine';
import { AnalyticsEngine } from './game/AnalyticsEngine';
import { Validator } from './game/Validator';

import { Header } from './components/Header';
import { RescueBanner } from './components/RescueBanner';
import { GridBoard } from './components/GridBoard';
import { Controls } from './components/Controls';
import { SimulationModal } from './components/SimulationModal';
import { NoMoreMovesModal } from './components/NoMoreMovesModal';

export function App() {
  const [level, setLevel] = useState<number>(1);
  const [attemptIndex, setAttemptIndex] = useState<number>(0);
  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState<number>(1);

  const [cells, setCells] = useState<Cell[]>([]);
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [invalidPairIds, setInvalidPairIds] = useState<string[]>([]);
  const [matchDirection, setMatchDirection] = useState<MatchDirection | null>(null);

  const [addRowsUsed, setAddRowsUsed] = useState<number>(0);
  const [failedAddRows, setFailedAddRows] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isSimModalVisible, setIsSimModalVisible] = useState<boolean>(false);

  const config: LevelConfig = getLevelConfig(level);

  // Initialize board whenever level or attemptIndex changes
  useEffect(() => {
    initLevel(level, attemptIndex);
  }, [level, attemptIndex]);

  const initLevel = (lvl: number, attempt: number) => {
    const newBoard = BoardGenerator.generateBoard(lvl, attempt);
    setCells(newBoard);
    setSelectedCellId(null);
    setMatchedPairIds([]);
    setInvalidPairIds([]);
    setMatchDirection(null);
    setAddRowsUsed(0);
    setFailedAddRows(0);
    setScore(0);
    setIsCompleted(false);
    setIsGameOver(false);
  };

  /**
   * Reactive End-Game Evaluator Effect
   * Monitors board state and Add Rows used. Triggers No More Moves modal ONLY when:
   * 1. Add Rows Left == 0 (addRowsUsed === maxAddRows)
   * 2. No legal matches exist (MatchFinder.findAllMatches === 0)
   * 3. Validator confirms board is dead-end / cannot be completed.
   */
  useEffect(() => {
    if (cells.length === 0 || isCompleted) return;

    const activeCells = cells.filter(c => !c.isCleared);

    // 1. Victory Check
    if (activeCells.length === 0) {
      setIsCompleted(true);
      setMaxUnlockedLevel(prev => Math.max(prev, level + 1));
      return;
    }

    // 2. End-of-Level Check: Only when ALL 6 Add Rows are exhausted
    if (addRowsUsed >= config.maxAddRows) {
      const openMatches = MatchFinder.findAllMatches(cells);
      if (openMatches.length === 0) {
        const solvabilityReport = Validator.validateState(cells, config, config.maxAddRows);
        if (solvabilityReport.isDeadEnd || !solvabilityReport.isValid) {
          setIsGameOver(true);
        }
      }
    }
  }, [cells, addRowsUsed, config, level, isCompleted]);

  // Handle cell selection & matching
  const handleCellPress = (cell: Cell) => {
    if (cell.isCleared || isCompleted || isGameOver) return;

    if (!selectedCellId) {
      setSelectedCellId(cell.id);
      setInvalidPairIds([]);
      setMatchedPairIds([]);
      setMatchDirection(null);
      return;
    }

    if (selectedCellId === cell.id) {
      // Toggle unselect
      setSelectedCellId(null);
      return;
    }

    const firstCell = cells.find(c => c.id === selectedCellId);
    if (!firstCell) {
      setSelectedCellId(cell.id);
      return;
    }

    // Verify valid match pair
    const allMatches = MatchFinder.findAllMatches(cells);
    const matchObj = allMatches.find(m => 
      (m.cellA.id === firstCell.id && m.cellB.id === cell.id) ||
      (m.cellA.id === cell.id && m.cellB.id === firstCell.id)
    );

    if (matchObj) {
      // Flash green match highlight and direction banner for 350ms
      setMatchedPairIds([firstCell.id, cell.id]);
      setMatchDirection(matchObj.direction);

      setTimeout(() => {
        const updatedCells = cells.map(c => {
          if (c.id === firstCell.id || c.id === cell.id) {
            return { ...c, isCleared: true };
          }
          return c;
        });

        setCells(updatedCells);
        setSelectedCellId(null);
        setMatchedPairIds([]);
        setMatchDirection(null);
        setScore(prev => prev + 20);
        setFailedAddRows(RescueEngine.onMatchExecuted());
      }, 350);
    } else {
      // Invalid match feedback
      setInvalidPairIds([firstCell.id, cell.id]);
      setTimeout(() => {
        setSelectedCellId(null);
        setInvalidPairIds([]);
      }, 400);
    }
  };

  // Handle Add Row (+)
  const handleAddRow = () => {
    if (isCompleted || isGameOver || addRowsUsed >= config.maxAddRows) return;

    const availableMatches = MatchFinder.findAllMatches(cells);
    const hadMatchesBeforeAdd = availableMatches.length > 0;

    const updatedFailedCount = RescueEngine.onAddRowExecuted(failedAddRows, hadMatchesBeforeAdd);
    setFailedAddRows(updatedFailedCount);

    const newRow = AddRowEngine.generateNextRow(cells, config, updatedFailedCount, addRowsUsed);
    const updatedCells = [...cells, ...newRow];

    setCells(updatedCells);
    setAddRowsUsed(prev => prev + 1);
    setSelectedCellId(null);
    setMatchedPairIds([]);
    setMatchDirection(null);
  };

  const metrics = AnalyticsEngine.computeMetrics(cells);

  return (
    <div style={styles.appWrapper}>
      <div style={styles.content}>
        {/* Header HUD */}
        <Header
          level={level}
          attemptIndex={attemptIndex}
          config={config}
          score={score}
          addRowsUsed={addRowsUsed}
          maxAddRows={config.maxAddRows}
          failedAddRows={failedAddRows}
        />

        {/* Rescue Banner */}
        <RescueBanner failedAddRows={failedAddRows} addRowsUsed={addRowsUsed} maxAddRows={config.maxAddRows} />

        {/* Victory Card */}
        {isCompleted && (
          <div style={styles.statusCardWin}>
            <div style={styles.statusTitleWin}>🎉 LEVEL CLEARED!</div>
            <div style={styles.statusSubtitleWin}>Outstanding deterministic problem solving! Level {level + 1} Unlocked.</div>
            <button
              onClick={() => setLevel(prev => Math.min(20, prev + 1))}
              style={styles.nextLevelButton}
            >
              NEXT LEVEL {level < 20 ? level + 1 : 20} ▶
            </button>
          </div>
        )}

        {/* Dynamic 9-Column Board */}
        <GridBoard
          cells={cells}
          selectedCellId={selectedCellId}
          matchedPairIds={matchedPairIds}
          invalidPairIds={invalidPairIds}
          matchDirection={matchDirection}
          onCellPress={handleCellPress}
        />

        {/* Analytics HUD */}
        <div style={styles.analyticsBar}>
          <span style={styles.analyticsText}>
            Active: <span style={styles.analyticsVal}>{metrics.activeCells}</span> • 
            Matches: <span style={styles.analyticsVal}>{metrics.openMatchesCount}</span> • 
            Stragglers: <span style={styles.analyticsVal}>{metrics.stragglerRowsCount}</span> • 
            Isolated: <span style={styles.analyticsVal}>{metrics.isolatedNumbersCount}</span>
          </span>
        </div>

        {/* Control Bar */}
        <Controls
          level={level}
          attemptIndex={attemptIndex}
          addRowsUsed={addRowsUsed}
          maxAddRows={config.maxAddRows}
          isCompleted={isCompleted}
          maxUnlockedLevel={maxUnlockedLevel}
          onAddRow={handleAddRow}
          onRestart={() => initLevel(level, attemptIndex)}
          onChangeLevel={newLvl => setLevel(newLvl)}
          onChangeAttempt={newAtt => setAttemptIndex(newAtt)}
          onOpenSimulation={() => setIsSimModalVisible(true)}
        />
      </div>

      {/* Simulation Dashboard Modal */}
      <SimulationModal
        isVisible={isSimModalVisible}
        onClose={() => setIsSimModalVisible(false)}
      />

      {/* Dedicated No More Moves End-Of-Level Modal */}
      <NoMoreMovesModal
        isVisible={isGameOver && !isCompleted}
        level={level}
        onRetryLevel={() => initLevel(level, attemptIndex)}
        onRestartGame={() => {
          setLevel(1);
          initLevel(1, 0);
        }}
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  appWrapper: {
    minHeight: '100vh',
    backgroundColor: '#090d16',
    display: 'flex',
    justifyContent: 'center',
    padding: '20px 12px',
    boxSizing: 'border-box',
  },
  content: {
    width: '100%',
    maxWidth: 520,
    display: 'flex',
    flexDirection: 'column',
  },
  statusCardWin: {
    backgroundColor: '#064e3b',
    border: '1px solid #10b981',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  statusTitleWin: {
    fontSize: 20,
    fontWeight: 800,
    color: '#34d399',
    marginBottom: 4,
  },
  statusSubtitleWin: {
    fontSize: 12,
    color: '#a7f3d0',
    marginBottom: 12,
  },
  nextLevelButton: {
    backgroundColor: '#10b981',
    color: '#ffffff',
    fontWeight: 800,
    fontSize: 14,
    padding: '10px 20px',
    borderRadius: 10,
    border: 'none',
    cursor: 'pointer',
  },
  analyticsBar: {
    marginTop: 12,
    backgroundColor: '#1e293b',
    padding: '8px 12px',
    borderRadius: 10,
    textAlign: 'center',
  },
  analyticsText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  analyticsVal: {
    color: '#38bdf8',
    fontWeight: 700,
  },
};
