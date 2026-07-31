export interface Cell {
  id: string;
  value: number; // 1..9
  row: number;
  col: number;
  isCleared: boolean;
}

export type MatchDirection = 
  | 'horizontal' 
  | 'vertical' 
  | 'diagonal-right' 
  | 'diagonal-left' 
  | 'wraparound';

export type MatchType = 'equal' | 'sum10';

export interface MatchPair {
  cellA: Cell;
  cellB: Cell;
  matchType: MatchType;
  direction: MatchDirection;
}

export interface LevelConfig {
  level: number;
  targetCompletionTimeSec: number;
  matchDensity: number; // 0.0 .. 1.0 (Higher = more easy direct matches)
  decoyRatio: number;   // 0.0 .. 1.0 (Higher = more non-matching noise)
  idealAddRows: number;
  maxAddRows: number;   // default 6
  helperStrength: number;          // 0.0 .. 1.0
  chainProbability: number;        // 0.0 .. 1.0
  buriedPairProbability: number;   // 0.0 .. 1.0
  instantPairProbability: number;  // 0.0 .. 1.0
}

export type PlayerProfileType = 'beginner' | 'average' | 'expert';

export interface BoardMetrics {
  totalCells: number;
  activeCells: number;
  clearedCells: number;
  openMatchesCount: number;
  buriedDepthScore: number;
  complexityScore: number;
  stragglerRowsCount: number;
  isolatedNumbersCount: number;
}

export interface LevelSimulationResult {
  level: number;
  profile: PlayerProfileType;
  attemptsTested: number;
  winsCount: number;
  successRate: number;      // 0..100
  avgAddRowsUsed: number;
  avgMovesCount: number;
  avgEstimatedTimeSec: number;
  passesTarget: boolean;
}

export interface GameState {
  level: number;
  attemptIndex: number;
  cells: Cell[];
  selectedCellId: string | null;
  addRowsUsed: number;
  maxAddRows: number;
  failedAddRows: number; // consecutive Add Rows without match
  score: number;
  isCompleted: boolean;
  isGameOver: boolean;
  message: string;
}
