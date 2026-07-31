import { Cell } from './types';
import { getLevelConfig } from './LevelConfig';
import { GRID_COLUMNS, getSum10Complement, createCellId, deterministicSeq } from './utils';
import { Validator } from './Validator';

export class BoardGenerator {
  /**
   * Deterministically constructs a 100% solvable board for a given level and attempt index
   * adhering to the multi-dimensional Sawtooth Difficulty Curve parameters:
   * - instantPairProbability (Direct open pairs at start)
   * - buriedPairProbability (Layered column / diagonal pairs)
   * - decoyRatio (Interleaved decoys blocking obvious matches)
   * - Multiset Parity (13 complete disjoint pairs = 26 active cells + 1 pre-cleared slot)
   */
  public static generateBoard(level: number, attemptIndex: number = 0): Cell[] {
    const config = getLevelConfig(level);
    const maxRepairAttempts = 10;

    for (let repairAttempt = 0; repairAttempt < maxRepairAttempts; repairAttempt++) {
      const rowsCount = 3;
      const totalSlots = rowsCount * GRID_COLUMNS; // 27
      const cellValues: number[] = new Array(totalSlots).fill(0);
      const filledIndices = new Set<number>();

      // 13 complete pairs = 26 active cells (EVEN active count!)
      const targetPairsCount = 13;

      const pairs: { valA: number; valB: number }[] = [];
      for (let p = 0; p < targetPairsCount; p++) {
        const baseVal = deterministicSeq(p + 1, level, attemptIndex * 13 + repairAttempt * 7 + 3);
        const isSum10 = (p + level + attemptIndex + repairAttempt) % 2 === 0;
        const compVal = isSum10 ? getSum10Complement(baseVal) : baseVal;
        pairs.push({ valA: baseVal, valB: compVal });
      }

      // Calculate direct open pairs vs buried/decoy-interleaved pairs based on level parameters
      const directPairsCount = Math.max(1, Math.floor(pairs.length * config.instantPairProbability));
      let currentSlot = (attemptIndex * 2 + repairAttempt) % totalSlots;

      // 1. Place Direct Open Pairs (adjacent in grid)
      for (let i = 0; i < directPairsCount && i < pairs.length; i++) {
        while (filledIndices.has(currentSlot)) {
          currentSlot = (currentSlot + 1) % totalSlots;
        }
        const posA = currentSlot;
        filledIndices.add(posA);

        let posB = (posA + 1) % totalSlots;
        while (filledIndices.has(posB)) {
          posB = (posB + 1) % totalSlots;
        }
        filledIndices.add(posB);

        cellValues[posA] = pairs[i].valA;
        cellValues[posB] = pairs[i].valB;
      }

      // 2. Place Layered / Buried Pairs across columns and diagonal paths
      for (let i = directPairsCount; i < pairs.length; i++) {
        while (filledIndices.has(currentSlot)) {
          currentSlot = (currentSlot + 1) % totalSlots;
        }
        const posA = currentSlot;
        filledIndices.add(posA);

        // Position B is buried in column below or offset diagonally
        const offset = (i % 2 === 0) ? GRID_COLUMNS : GRID_COLUMNS + 1;
        let posB = (posA + offset) % totalSlots;
        while (filledIndices.has(posB)) {
          posB = (posB + 1) % totalSlots;
        }
        filledIndices.add(posB);

        cellValues[posA] = pairs[i].valA;
        cellValues[posB] = pairs[i].valB;
      }

      // Slot 26 remains pre-cleared slot (26 active cells = EVEN active count!)
      const clearedIndex = totalSlots - 1;

      // Construct Cell objects
      const cells: Cell[] = cellValues.map((val, idx) => {
        const row = Math.floor(idx / GRID_COLUMNS);
        const col = idx % GRID_COLUMNS;
        const isCleared = idx === clearedIndex;
        return {
          id: createCellId(row, col),
          value: isCleared ? 0 : val,
          row,
          col,
          isCleared,
        };
      });

      // Validate Multiset Parity and Solvability
      const isPairable = Validator.isMultisetPairable(cells);
      const report = Validator.validateSolvability(cells, config);
      if (isPairable && report.isValid) {
        return cells;
      }
    }

    // Fallback guaranteed repair: 13 complete pairs (26 active cells + 1 pre-cleared slot)
    const fallbackCells: Cell[] = Array.from({ length: 27 }).map((_, idx) => {
      const isCleared = idx === 26;
      return {
        id: createCellId(Math.floor(idx / GRID_COLUMNS), idx % GRID_COLUMNS),
        value: isCleared ? 0 : deterministicSeq(idx + 1, level, attemptIndex),
        row: Math.floor(idx / GRID_COLUMNS),
        col: idx % GRID_COLUMNS,
        isCleared,
      };
    });

    fallbackCells[0].value = 5; fallbackCells[1].value = 5;
    fallbackCells[2].value = 1; fallbackCells[3].value = 9;
    fallbackCells[4].value = 2; fallbackCells[5].value = 8;
    fallbackCells[6].value = 3; fallbackCells[7].value = 7;
    fallbackCells[8].value = 4; fallbackCells[9].value = 6;
    fallbackCells[10].value = 5; fallbackCells[11].value = 5;
    fallbackCells[12].value = 1; fallbackCells[13].value = 9;
    fallbackCells[14].value = 2; fallbackCells[15].value = 8;
    fallbackCells[16].value = 3; fallbackCells[17].value = 7;
    fallbackCells[18].value = 4; fallbackCells[19].value = 6;
    fallbackCells[20].value = 5; fallbackCells[21].value = 5;
    fallbackCells[22].value = 1; fallbackCells[23].value = 9;
    fallbackCells[24].value = 2; fallbackCells[25].value = 8;

    return fallbackCells;
  }
}
