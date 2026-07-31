import { SimulationEngine } from './Simulation';
import { getLevelConfig } from './LevelConfig';

console.log('===============================================================');
console.log(' DETERMINISTIC AUTOMATED SIMULATION BENCHMARK (20 LEVELS) ');
console.log(' Zero PRNG / RNG • 3 Player Profiles • Multiple Layout Templates');
console.log('===============================================================\n');

const profiles = ['expert', 'average', 'beginner'] as const;

profiles.forEach(profile => {
  console.log(`\n--- PROFILE: ${profile.toUpperCase()} ---`);
  console.log('Lvl | Success Rate | Avg Add Rows | Avg Time (s) | Target (s) | Compliance');
  console.log('--------------------------------------------------------------------------');

  for (let lvl = 1; lvl <= 20; lvl++) {
    const res = SimulationEngine.runLevelSimulation(lvl, profile, 5);
    const cfg = getLevelConfig(lvl);
    const passStr = res.passesTarget ? '✅ PASS' : '⚠️ REVIEW';

    console.log(
      `L${lvl.toString().padEnd(2)}  | ` +
      `${res.successRate.toString().padStart(3)}%          | ` +
      `${res.avgAddRowsUsed.toString().padStart(4)} / ${cfg.maxAddRows}    | ` +
      `${res.avgEstimatedTimeSec.toString().padStart(4)}s        | ` +
      `${cfg.targetCompletionTimeSec.toString().padStart(4)}s     | ` +
      `${passStr}`
    );
  }
});

console.log('\n===============================================================');
console.log(' BENCHMARK COMPLETED SUCCESSFULLY ');
console.log('===============================================================');
