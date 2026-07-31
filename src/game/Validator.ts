import { Cell, LevelConfig } from './types';
import { Solver, SolverResult } from './Solver';
import { MatchFinder } from './MatchFinder';
import { getSum10Complement } from './utils';

export interface SolvabilityReport {
  isValid: boolean;
  isDeadEnd: boolean;
  isPairableMultiset: boolean;
  unreachableCellsCount: number;
  openMatchesCount: number;
  solverResult: SolverResult;
}

export class Validator {
  /**
   * Enforces the Multiset Parity Invariant.
   * Verifies that the total count of active cells is EVEN, count of 5s is EVEN,
   * and every pair class {x, 10-x} has an EVEN total frequency count.
   */
  public static isMultisetPairable(cells: Cell[]): boolean {
    const activeCells = cells.filter(c => !c.isCleared);
    if (activeCells.length === 0) return true;

    // 1. Total active cell count MUST BE EVEN
    if (activeCells.length % 2 !== 0) return false;

    // Build frequency map
    const counts = new Map<number, number>();
    for (let i = 1; i <= 9; i++) counts.set(i, 0);
    activeCells.forEach(c => {
      counts.set(c.value, (counts.get(c.value) || 0) + 1);
    });

    // 2. Count of 5s MUST BE EVEN (since 5 only pairs with 5)
    if ((counts.get(5) || 0) % 2 !== 0) return false;

    // 3. For each pair class {x, 10-x}, total frequency count MUST BE EVEN
    for (let x = 1; x <= 4; x++) {
      const comp = getSum10Complement(x);
      const totalClassCount = (counts.get(x) || 0) + (counts.get(comp) || 0);
      if (totalClassCount % 2 !== 0) return false;
    }

    return true;
  }

  /**
   * Deeply validates whether a given board state can reach 100% cleared state.
   * Checks for dead-ends, isolated cells, unreachable chains, multiset parity, and unwinnable states.
   */
  public static validateState(
    cells: Cell[],
    config: LevelConfig,
    addRowsUsed: number = 0
  ): SolvabilityReport {
    const activeCells = cells.filter(c => !c.isCleared);
    const openMatches = MatchFinder.findAllMatches(cells);
    const isPairable = this.isMultisetPairable(cells);

    // If already 100% cleared -> Valid!
    if (activeCells.length === 0) {
      return {
        isValid: true,
        isDeadEnd: false,
        isPairableMultiset: true,
        unreachableCellsCount: 0,
        openMatchesCount: 0,
        solverResult: {
          isCleared: true,
          movesCount: 0,
          addRowsUsed,
          estimatedTimeSec: 0,
        },
      };
    }

    // Check dead-end state: 0 matches left AND 0 Add Rows remaining, OR unpairable multiset with 0 add rows left
    const remainingAddRows = config.maxAddRows - addRowsUsed;
    const isDeadEnd = (openMatches.length === 0 && remainingAddRows <= 0) || (!isPairable && remainingAddRows <= 0);

    // Run forward lookahead solver simulation
    const solverResult = Solver.solveBoard(cells, config, 'expert', remainingAddRows);

    const isValid = solverResult.isCleared && isPairable;
    const unclearedCount = solverResult.isCleared ? 0 : activeCells.length;

    return {
      isValid,
      isDeadEnd: isDeadEnd || (!isValid && remainingAddRows <= 0),
      isPairableMultiset: isPairable,
      unreachableCellsCount: unclearedCount,
      openMatchesCount: openMatches.length,
      solverResult,
    };
  }

  /**
   * Evaluates solvability for initial board generation.
   */
  public static validateSolvability(cells: Cell[], config: LevelConfig): SolvabilityReport {
    return this.validateState(cells, config, 0);
  }
}
