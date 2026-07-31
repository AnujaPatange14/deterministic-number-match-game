import { Cell, BoardMetrics } from './types';
import { MatchFinder } from './MatchFinder';
import { GRID_COLUMNS } from './utils';

export class AnalyticsEngine {
  /**
   * Computes comprehensive structural board metrics and dynamic difficulty scores.
   */
  public static computeMetrics(cells: Cell[]): BoardMetrics {
    const totalCells = cells.length;
    const activeCells = cells.filter(c => !c.isCleared);
    const clearedCells = totalCells - activeCells.length;

    const openMatches = MatchFinder.findAllMatches(cells);
    const openMatchesCount = openMatches.length;

    // Calculate straggler rows (rows with exactly 1 active number remaining)
    const rowCounts = new Map<number, number>();
    activeCells.forEach(c => {
      rowCounts.set(c.row, (rowCounts.get(c.row) || 0) + 1);
    });

    let stragglerRowsCount = 0;
    rowCounts.forEach(count => {
      if (count === 1) stragglerRowsCount++;
    });

    // Calculate isolated numbers (active numbers present in 0 open matches)
    const matchedCellIds = new Set<string>();
    openMatches.forEach(m => {
      matchedCellIds.add(m.cellA.id);
      matchedCellIds.add(m.cellB.id);
    });

    const isolatedNumbersCount = activeCells.filter(c => !matchedCellIds.has(c.id)).length;

    // Calculate buried depth score (cells with uncleared cells directly above them)
    let buriedCount = 0;
    activeCells.forEach(cell => {
      const cellAbove = cells.find(c => c.col === cell.col && c.row === cell.row - 1);
      if (cellAbove && !cellAbove.isCleared) {
        buriedCount++;
      }
    });

    const buriedDepthScore = activeCells.length > 0 
      ? Math.round((buriedCount / activeCells.length) * 100) / 100 
      : 0;

    // Overall board complexity score (higher = more complex/deadlocked)
    const complexityScore = Math.round(
      (activeCells.length * 0.4) +
      (isolatedNumbersCount * 2.0) +
      (stragglerRowsCount * 1.5) -
      (openMatchesCount * 1.2) +
      (buriedDepthScore * 10)
    );

    return {
      totalCells,
      activeCells: activeCells.length,
      clearedCells,
      openMatchesCount,
      buriedDepthScore,
      complexityScore: Math.max(0, complexityScore),
      stragglerRowsCount,
      isolatedNumbersCount,
    };
  }
}
