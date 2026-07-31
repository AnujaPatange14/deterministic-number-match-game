import { Cell, MatchPair, MatchDirection, MatchType } from './types';
import { GRID_COLUMNS } from './utils';

export class MatchFinder {
  /**
   * Evaluates whether two values satisfy the Number Match rule (Equal OR Sum to 10).
   */
  public static isValidPairValue(v1: number, v2: number): boolean {
    if (v1 <= 0 || v2 <= 0) return false;
    return v1 === v2 || v1 + v2 === 10;
  }

  /**
   * Determines the match type ('equal' | 'sum10').
   */
  public static getMatchType(v1: number, v2: number): MatchType {
    if (v1 === v2) return 'equal';
    return 'sum10';
  }

  /**
   * Scans the grid and finds all currently available valid match pairs across
   * Horizontal, Vertical, Diagonal-Right, Diagonal-Left, and Wrap-Around connections.
   */
  public static findAllMatches(cells: Cell[]): MatchPair[] {
    const matches: MatchPair[] = [];
    const registeredPairs = new Set<string>();

    const maxRow = cells.length > 0 
      ? Math.max(...cells.map(c => c.row)) 
      : 0;

    // Helper map for fast (row, col) cell lookup
    const cellMap = new Map<string, Cell>();
    cells.forEach(c => {
      cellMap.set(`${c.row}_${c.col}`, c);
    });

    const addMatch = (cellA: Cell, cellB: Cell, direction: MatchDirection) => {
      if (cellA.isCleared || cellB.isCleared) return;
      if (!this.isValidPairValue(cellA.value, cellB.value)) return;

      // Unique key for deduplication
      const key = cellA.id < cellB.id 
        ? `${cellA.id}_${cellB.id}` 
        : `${cellB.id}_${cellA.id}`;

      if (!registeredPairs.has(key)) {
        registeredPairs.add(key);
        matches.push({
          cellA,
          cellB,
          matchType: this.getMatchType(cellA.value, cellB.value),
          direction,
        });
      }
    };

    // 1. Horizontal Scan (same row, skipping cleared cells)
    for (let r = 0; r <= maxRow; r++) {
      for (let c = 0; c < GRID_COLUMNS; c++) {
        const startCell = cellMap.get(`${r}_${c}`);
        if (!startCell || startCell.isCleared) continue;

        // Scan right
        for (let nextC = c + 1; nextC < GRID_COLUMNS; nextC++) {
          const targetCell = cellMap.get(`${r}_${nextC}`);
          if (!targetCell) continue;
          if (!targetCell.isCleared) {
            addMatch(startCell, targetCell, 'horizontal');
            break; // First non-cleared cell blocks further scan in this direction
          }
        }
      }
    }

    // 2. Vertical Scan (same column, skipping cleared cells)
    for (let c = 0; c < GRID_COLUMNS; c++) {
      for (let r = 0; r <= maxRow; r++) {
        const startCell = cellMap.get(`${r}_${c}`);
        if (!startCell || startCell.isCleared) continue;

        // Scan down
        for (let nextR = r + 1; nextR <= maxRow; nextR++) {
          const targetCell = cellMap.get(`${nextR}_${c}`);
          if (!targetCell) continue;
          if (!targetCell.isCleared) {
            addMatch(startCell, targetCell, 'vertical');
            break; // First non-cleared cell blocks further scan down
          }
        }
      }
    }

    // 3. Diagonal-Right Scan (down-right, skipping cleared cells)
    for (let r = 0; r <= maxRow; r++) {
      for (let c = 0; c < GRID_COLUMNS; c++) {
        const startCell = cellMap.get(`${r}_${c}`);
        if (!startCell || startCell.isCleared) continue;

        let step = 1;
        while (r + step <= maxRow && c + step < GRID_COLUMNS) {
          const targetCell = cellMap.get(`${r + step}_${c + step}`);
          if (targetCell && !targetCell.isCleared) {
            addMatch(startCell, targetCell, 'diagonal-right');
            break;
          }
          step++;
        }
      }
    }

    // 4. Diagonal-Left Scan (down-left, skipping cleared cells)
    for (let r = 0; r <= maxRow; r++) {
      for (let c = 0; c < GRID_COLUMNS; c++) {
        const startCell = cellMap.get(`${r}_${c}`);
        if (!startCell || startCell.isCleared) continue;

        let step = 1;
        while (r + step <= maxRow && c - step >= 0) {
          const targetCell = cellMap.get(`${r + step}_${c - step}`);
          if (targetCell && !targetCell.isCleared) {
            addMatch(startCell, targetCell, 'diagonal-left');
            break;
          }
          step++;
        }
      }
    }

    // 5. Wrap-Around Scan (1D linear order skipping cleared cells)
    const activeCells = cells.filter(c => !c.isCleared);
    for (let i = 0; i < activeCells.length - 1; i++) {
      const cellA = activeCells[i];
      const cellB = activeCells[i + 1];
      if (cellA.row !== cellB.row) {
        // Across rows wrap-around match
        addMatch(cellA, cellB, 'wraparound');
      }
    }

    return matches;
  }

  /**
   * Checks if two specific cells form a valid connection in the current board state.
   */
  public static isPairValid(cellA: Cell, cellB: Cell, cells: Cell[]): boolean {
    const allMatches = this.findAllMatches(cells);
    return allMatches.some(m => 
      (m.cellA.id === cellA.id && m.cellB.id === cellB.id) ||
      (m.cellA.id === cellB.id && m.cellB.id === cellA.id)
    );
  }
}
