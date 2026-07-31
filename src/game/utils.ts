import { Cell } from './types';

export const GRID_COLUMNS = 9;

/**
 * Calculates 1D linear array index from 2D (row, col) coordinates.
 */
export function rowColToIndex(row: number, col: number): number {
  return row * GRID_COLUMNS + col;
}

/**
 * Calculates 2D (row, col) coordinates from 1D linear array index.
 */
export function indexToRowCol(index: number): { row: number; col: number } {
  return {
    row: Math.floor(index / GRID_COLUMNS),
    col: index % GRID_COLUMNS,
  };
}

/**
 * Generates a unique cell identifier.
 */
export function createCellId(row: number, col: number): string {
  return `cell_${row}_${col}`;
}

/**
 * Deep clones cell array immutably.
 */
export function cloneCells(cells: Cell[]): Cell[] {
  return cells.map(c => ({ ...c }));
}

/**
 * Returns the complement value required to sum to 10.
 */
export function getSum10Complement(value: number): number {
  if (value < 1 || value > 9) return 5;
  return 10 - value;
}

/**
 * Pure deterministic sequence generator for rule-based board synthesis.
 * Uses integer modular arithmetic derived strictly from input parameters (zero PRNG).
 */
export function deterministicSeq(step: number, level: number, salt: number = 0): number {
  const p1 = 17;
  const p2 = 31;
  const p3 = 53;
  const raw = Math.abs((step * p1 + level * p2 + salt * p3) % 9) + 1;
  return raw;
}
