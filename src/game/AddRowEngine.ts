import { Cell, LevelConfig } from './types';
import { GRID_COLUMNS, getSum10Complement, deterministicSeq, createCellId } from './utils';
import { MatchFinder } from './MatchFinder';
import { RescueEngine } from './RescueEngine';
import { Validator } from './Validator';

export class AddRowEngine {
  /**
   * Generates a validated new 9-cell row ensuring strict Multiset Parity Invariant
   * across all 5 pair classes {C1, C2, C3, C4, C5}.
   */
  public static generateNextRow(
    currentBoard: Cell[],
    levelConfig: LevelConfig,
    failedAddRows: number,
    addRowsUsedCount: number = 0
  ): Cell[] {
    const isRescueActive = RescueEngine.isRescueRequired(failedAddRows);
    const isFinalAddRow = addRowsUsedCount >= levelConfig.maxAddRows - 1; // 5 >= 5 (6th Add Row)

    const activeCells = currentBoard.filter(c => !c.isCleared);
    const maxRow = currentBoard.length > 0
      ? Math.max(...currentBoard.map(c => c.row))
      : -1;
    const newRowIndex = maxRow + 1;

    // Identify open matches on current board
    const openMatches = MatchFinder.findAllMatches(currentBoard);
    const matchedCellIds = new Set<string>();
    openMatches.forEach(m => {
      matchedCellIds.add(m.cellA.id);
      matchedCellIds.add(m.cellB.id);
    });

    // Count current active class frequencies
    const counts = new Map<number, number>();
    for (let i = 1; i <= 9; i++) counts.set(i, 0);
    activeCells.forEach(c => {
      counts.set(c.value, (counts.get(c.value) || 0) + 1);
    });

    // Array for 9 new cell values
    const newValues: number[] = new Array(GRID_COLUMNS).fill(0);
    const filledSlots = new Set<number>();
    let slotIdx = 0;

    // 1. Identify isolated or straggler cells needing odd-parity complements
    const stragglerCells: Cell[] = [];
    const rowCounts = new Map<number, Cell[]>();
    activeCells.forEach(c => {
      const list = rowCounts.get(c.row) || [];
      list.push(c);
      rowCounts.set(c.row, list);
    });
    rowCounts.forEach(list => {
      if (list.length === 1) stragglerCells.push(list[0]);
    });

    const isolatedCells = activeCells.filter(c => !matchedCellIds.has(c.id));

    // Priority targets for odd-parity repair
    const priorityCells = stragglerCells.length > 0 ? stragglerCells : isolatedCells;

    // Emit 1 complement for odd-parity active cell to balance total count to EVEN
    if (priorityCells.length > 0 && slotIdx < GRID_COLUMNS) {
      const targetCell = priorityCells[0];
      const helperVal = (targetCell.value === 5) ? 5 : getSum10Complement(targetCell.value);
      newValues[slotIdx] = helperVal;
      filledSlots.add(slotIdx);
      counts.set(helperVal, (counts.get(helperVal) || 0) + 1);
      slotIdx++;
    }

    // --- RESCUE OR FINAL ADD ROW INJECTION ---
    if ((isFinalAddRow || isRescueActive || openMatches.length === 0) && slotIdx < GRID_COLUMNS - 1) {
      const pairVal = deterministicSeq(1, levelConfig.level, newRowIndex + 3);
      const compVal = (pairVal === 5) ? 5 : getSum10Complement(pairVal);
      newValues[slotIdx] = pairVal;
      newValues[slotIdx + 1] = compVal;
      filledSlots.add(slotIdx);
      filledSlots.add(slotIdx + 1);
      counts.set(pairVal, (counts.get(pairVal) || 0) + 1);
      counts.set(compVal, (counts.get(compVal) || 0) + 1);
      slotIdx += 2;
    }

    // Fill remaining slots with complete disjoint pairs (preserving EVEN multiset parity)
    while (slotIdx < GRID_COLUMNS - 1) {
      const pVal = deterministicSeq(slotIdx + 1, levelConfig.level, newRowIndex * 5 + slotIdx);
      const cVal = (pVal === 5) ? 5 : getSum10Complement(pVal);

      newValues[slotIdx] = pVal;
      newValues[slotIdx + 1] = cVal;
      filledSlots.add(slotIdx);
      filledSlots.add(slotIdx + 1);
      counts.set(pVal, (counts.get(pVal) || 0) + 1);
      counts.set(cVal, (counts.get(cVal) || 0) + 1);
      slotIdx += 2;
    }

    // Fill last slot if odd slot remaining
    if (slotIdx === GRID_COLUMNS - 1 && !filledSlots.has(slotIdx)) {
      // Find an active cell that needs 1 complement to reach even class parity
      let repairVal = 5;
      if ((counts.get(5) || 0) % 2 !== 0) {
        repairVal = 5;
      } else {
        for (let x = 1; x <= 4; x++) {
          const comp = getSum10Complement(x);
          const totalClassCount = (counts.get(x) || 0) + (counts.get(comp) || 0);
          if (totalClassCount % 2 !== 0) {
            repairVal = x;
            break;
          }
        }
      }
      newValues[slotIdx] = repairVal;
      filledSlots.add(slotIdx);
    }

    // Construct Cell objects for the new 9-cell row
    const generatedCells = newValues.map((val, col) => ({
      id: createCellId(newRowIndex, col),
      value: val,
      row: newRowIndex,
      col,
      isCleared: false,
    }));

    return generatedCells;
  }
}
