import { LevelConfig } from './types';
import { getLevelConfig } from './LevelConfig';

export class DifficultyEngine {
  /**
   * Evaluates the synthetic difficulty rating (0.0 to 100.0) of a level configuration.
   */
  public static calculateDifficultyRating(config: LevelConfig): number {
    const decoyWeight = config.decoyRatio * 35;
    const densityPenalty = (1.0 - config.matchDensity) * 35;
    const buriedWeight = config.buriedPairProbability * 20;
    const helperDiscount = (1.0 - config.helperStrength) * 10;

    return Math.round((decoyWeight + densityPenalty + buriedWeight + helperDiscount) * 10) / 10;
  }

  /**
   * Evaluates whether a given level index is a sawtooth reset point (Level 6, 11, 16).
   */
  public static isSawtoothResetLevel(level: number): boolean {
    return level === 6 || level === 11 || level === 16;
  }

  /**
   * Retrieves summary descriptor for difficulty UI display.
   */
  public static getDifficultyLabel(level: number): string {
    const config = getLevelConfig(level);
    const score = this.calculateDifficultyRating(config);

    if (score < 30) return 'Easy';
    if (score < 50) return 'Medium';
    if (score < 70) return 'Hard';
    return 'Expert';
  }
}
