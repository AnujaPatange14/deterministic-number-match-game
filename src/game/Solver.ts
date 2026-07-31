import { Cell, LevelConfig, MatchPair, PlayerProfileType } from './types';
import { MatchFinder } from './MatchFinder';
import { AddRowEngine } from './AddRowEngine';
import { cloneCells } from './utils';

export interface SolverResult {
  isCleared: boolean;
  movesCount: number;
  addRowsUsed: number;
  estimatedTimeSec: number;
}

export class Solver {
  /**
   * Simulates solving a given board for a given player profile (Beginner, Average, Expert).
   */
  public static solveBoard(
    initialCells: Cell[],
    levelConfig: LevelConfig,
    profile: PlayerProfileType = 'expert',
    maxAddRowsAllowed: number = 6
  ): SolverResult {
    let cells = cloneCells(initialCells);
    let addRowsUsed = 0;
    let failedAddRows = 0;
    let movesCount = 0;
    const maxStepsLimit = 500; // Safety steps threshold

    let step = 0;
    while (step < maxStepsLimit) {
      step++;

      // Check win condition
      const activeCells = cells.filter(c => !c.isCleared);
      if (activeCells.length === 0) {
        return {
          isCleared: true,
          movesCount,
          addRowsUsed,
          estimatedTimeSec: this.estimateTimeSec(movesCount, addRowsUsed, profile),
        };
      }

      // Find all valid match pairs
      const availableMatches = MatchFinder.findAllMatches(cells);

      if (availableMatches.length > 0) {
        // Pick match according to player profile
        const selectedMatch = this.selectMatchForProfile(availableMatches, cells, profile);

        // Execute match
        const cellA = cells.find(c => c.id === selectedMatch.cellA.id);
        const cellB = cells.find(c => c.id === selectedMatch.cellB.id);
        if (cellA) cellA.isCleared = true;
        if (cellB) cellB.isCleared = true;

        movesCount++;
        failedAddRows = 0; // Reset failed Add Rows tracker on match
      } else {
        // No matches available: Must press Add Row (+)
        if (addRowsUsed >= maxAddRowsAllowed) {
          // Exceeded max Add Rows, failed
          return {
            isCleared: false,
            movesCount,
            addRowsUsed,
            estimatedTimeSec: this.estimateTimeSec(movesCount, addRowsUsed, profile),
          };
        }

        // Generate next row via AddRowEngine
        const newRow = AddRowEngine.generateNextRow(cells, levelConfig, failedAddRows);
        cells = [...cells, ...newRow];
        addRowsUsed++;
        failedAddRows++;
      }
    }

    const finalActive = cells.filter(c => !c.isCleared).length;
    return {
      isCleared: finalActive === 0,
      movesCount,
      addRowsUsed,
      estimatedTimeSec: this.estimateTimeSec(movesCount, addRowsUsed, profile),
    };
  }

  /**
   * Selects a match pair according to the player profile heuristic.
   */
  private static selectMatchForProfile(
    matches: MatchPair[],
    cells: Cell[],
    profile: PlayerProfileType
  ): MatchPair {
    if (profile === 'beginner') {
      // Beginner: Picks the first immediate match found (or horizontal/vertical over wraparound)
      const directMatch = matches.find(m => m.direction === 'horizontal' || m.direction === 'vertical');
      return directMatch || matches[0];
    }

    if (profile === 'average') {
      // Average: Prefers matches that clear stragglers or unblock columns
      const stragglerMatch = matches.find(m => {
        const rowACount = cells.filter(c => !c.isCleared && c.row === m.cellA.row).length;
        const rowBCount = cells.filter(c => !c.isCleared && c.row === m.cellB.row).length;
        return rowACount === 2 || rowBCount === 2;
      });
      return stragglerMatch || matches[0];
    }

    // Expert: Evaluates lookahead to maximize chain reactions and clear buried pairs
    let bestMatch = matches[0];
    let bestScore = -Infinity;

    for (const match of matches) {
      let score = 0;

      // Higher score for clearing wraparound or diagonal matches that unblock board
      if (match.direction === 'wraparound') score += 5;
      if (match.direction === 'vertical') score += 4;
      if (match.direction === 'diagonal-right' || match.direction === 'diagonal-left') score += 3;

      // Bonus for clearing cells with uncleared cells underneath them (unburying)
      const cellAHasBelow = cells.some(c => !c.isCleared && c.col === match.cellA.col && c.row > match.cellA.row);
      const cellBHasBelow = cells.some(c => !c.isCleared && c.col === match.cellB.col && c.row > match.cellB.row);
      if (cellAHasBelow) score += 3;
      if (cellBHasBelow) score += 3;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = match;
      }
    }

    return bestMatch;
  }

  /**
   * Calculates realistic estimated completion time (sec) based on move count and profile decision speed.
   */
  private static estimateTimeSec(moves: number, addRows: number, profile: PlayerProfileType): number {
    const secPerMove = profile === 'expert' ? 1.5 : profile === 'average' ? 2.2 : 3.0;
    const secPerAddRow = 2.0;
    return Math.round(moves * secPerMove + addRows * secPerAddRow);
  }
}
