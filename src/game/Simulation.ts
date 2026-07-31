import { LevelSimulationResult, PlayerProfileType } from './types';
import { getLevelConfig } from './LevelConfig';
import { BoardGenerator } from './BoardGenerator';
import { Solver } from './Solver';
import { Validator } from './Validator';

export class SimulationEngine {
  /**
   * Runs automated deterministic simulation for a specific level and player profile
   * across multiple deterministic board attempt templates. Incorporates a validation loop.
   */
  public static runLevelSimulation(
    level: number,
    profile: PlayerProfileType,
    attemptsCount: number = 5
  ): LevelSimulationResult {
    const config = getLevelConfig(level);
    let winsCount = 0;
    let totalAddRows = 0;
    let totalMoves = 0;
    let totalTimeSec = 0;

    for (let attempt = 0; attempt < attemptsCount; attempt++) {
      let board = BoardGenerator.generateBoard(level, attempt);

      // Simulation Validation Loop: Ensure board is validated
      let report = Validator.validateSolvability(board, config);
      if (!report.isValid) {
        // Repair board if initial validation fails
        board = BoardGenerator.generateBoard(level, attempt + 10);
      }

      const result = Solver.solveBoard(board, config, profile, config.maxAddRows);

      if (result.isCleared) winsCount++;
      totalAddRows += result.addRowsUsed;
      totalMoves += result.movesCount;
      totalTimeSec += result.estimatedTimeSec;
    }

    const successRate = Math.round((winsCount / attemptsCount) * 100);
    const avgAddRowsUsed = Math.round((totalAddRows / attemptsCount) * 10) / 10;
    const avgMovesCount = Math.round(totalMoves / attemptsCount);
    const avgEstimatedTimeSec = Math.round(totalTimeSec / attemptsCount);

    // Configurable benchmark compliance criteria
    const passesTarget = profile === 'expert'
      ? successRate >= 80 && avgAddRowsUsed <= config.maxAddRows
      : successRate >= 60;

    return {
      level,
      profile,
      attemptsTested: attemptsCount,
      winsCount,
      successRate,
      avgAddRowsUsed,
      avgMovesCount,
      avgEstimatedTimeSec,
      passesTarget,
    };
  }

  /**
   * Runs full simulation suite for all 20 levels across Beginner, Average, and Expert profiles.
   */
  public static runFullSuite(attemptsPerLevel: number = 5): LevelSimulationResult[] {
    const results: LevelSimulationResult[] = [];
    const profiles: PlayerProfileType[] = ['expert', 'average', 'beginner'];

    for (let l = 1; l <= 20; l++) {
      for (const profile of profiles) {
        results.push(this.runLevelSimulation(l, profile, attemptsPerLevel));
      }
    }

    return results;
  }
}
