# Deterministic Number Match Puzzle Game

A React Native (TypeScript) implementation of a **Deterministic Number Match Puzzle Game** built with Clean Architecture, Zero PRNG/RNG, a 20-Level Sawtooth Difficulty Curve, a Rule-Based Board Generator, an Add Row Priority Engine with Straggler Cleanup, a Rescue Mechanic, and a Deterministic Automated Simulation Suite modeling Beginner, Average, and Expert player profiles.

---

## 🏗️ Architecture Diagram

```
+--------------------------------------------------------------------------+
|                               UI LAYER                                   |
|   App.tsx  •  Header  •  GridBoard (9 Cols)  •  Controls  •  SimModal    |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
|                              GAME ENGINE                                 |
|                                                                          |
|  +--------------------+   +---------------------+   +-----------------+  |
|  | BoardGenerator.ts  |   |    AddRowEngine.ts    |   | RescueEngine.ts |  |
|  | (Rule-Based Templates)| |(Straggler->Deadlock|   | (Failed Count   |  |
|  | (Zero PRNG/RNG)    |   | ->Chain->Comp->Decoy|   |  Instant Match) |  |
|  +--------------------+   +---------------------+   +-----------------+  |
|            |                         |                       |           |
|            v                         v                       v           |
|  +--------------------+   +---------------------+   +-----------------+  |
|  |   MatchFinder.ts   |   |   AnalyticsEngine   |   |   Solver.ts     |  |
|  | (Horiz/Vert/Diag/  |   | (Complexity & Depth |   | (Profile Search |  |
|  |  Wraparound Rules) |   |  Metrics)           |   |  & Lookahead)   |  |
|  +--------------------+   +---------------------+   +-----------------+  |
|                                      |                                   |
|                                      v                                   |
|                           +---------------------+                        |
|                           |   SimulationEngine  |                        |
|                           | (Automated Benchmark|                        |
|                           |  Beg/Avg/Exp Suite) |                        |
|                           +---------------------+                        |
+--------------------------------------------------------------------------+
                                    |
                                    v
+--------------------------------------------------------------------------+
|                     CONFIG & DATA ARCHITECTURE                           |
|       LevelConfig.ts (20 Levels, Sawtooth Parameters) • types.ts         |
+--------------------------------------------------------------------------+
```

---

## 🎮 Game Rules & Match Finder

- **Grid**: 9 columns, starting with 3 rows (27 cells) and expanding dynamically.
- **Match Rules**: Two numbers are removed if:
  1. `Equal`: $5 + 5$, $8 + 8$
  2. `Sum to 10`: $1 + 9$, $2 + 8$, $3 + 7$, $4 + 6$, $5 + 5$
- **Directions**:
  - **Horizontal**: Same row, skipping cleared empty cells.
  - **Vertical**: Same column, skipping cleared empty cells.
  - **Diagonal-Right / Diagonal-Left**: Diagonal lines, skipping cleared empty cells.
  - **Wrap-Around**: 1D linear scan where the last uncleared cell of row $N$ connects to the first uncleared cell of row $N+1$.

---

## 📈 Sawtooth Level Difficulty Curve

The 20 levels follow a 5-level wave **Sawtooth Curve**:
- **Wave 1 (L1-L5)**: Difficulty rises (Match density drops from 70% to 45%, Decoy ratio increases from 10% to 40%).
- **Wave 2 (L6-L10)**: **Level 6 difficulty drops** (Match density resets to 60%, Decoy ratio to 20%), then rises to L10 peak.
- **Wave 3 (L11-L15)**: **Level 11 difficulty drops**, then rises to L15 peak.
- **Wave 4 (L16-L20)**: **Level 16 difficulty drops**, then rises to L20 master peak.

### Extended Level Parameters
Each level config defines:
- `targetCompletionTimeSec`: Target balance metric for simulation verification.
- `matchDensity`: Ratio of direct match pairs.
- `decoyRatio`: Proportion of non-matching noise cells.
- `helperStrength`: Frequency of targeted complement generation.
- `chainProbability`: Frequency of multi-step chain setups.
- `buriedPairProbability`: Layering depth of protected pairs.
- `instantPairProbability`: Direct playable match ratio.

---

## ⚡ Add Row Engine & Priority Order

Pressing **Add Row (+)** append 9 numbers to the board following the strict hierarchy:

$$\text{Stragglers} \longrightarrow \text{Deadlocks} \longrightarrow \text{Chain Builder} \longrightarrow \text{Complements} \longrightarrow \text{Decoys}$$

1. **Stragglers**: Detects rows containing only 1 uncleared cell and generates its complement so the row can be completely cleared.
2. **Deadlocks**: Identifies isolated numbers with 0 current matches on board and injects matching target numbers.
3. **Chain Builder**: Constructs sequential chain pairs where clearing pair A unblocks pair B.
4. **Complements**: Provides numbers completing remaining active board cells.
5. **Decoys**: Fills remaining slots with rule-based non-matching numbers.

### Rescue Mechanic
- Tracks `failedAddRows`: Consecutive Add Rows pressed without producing a match.
- If `failedAddRows >= 2`, triggers **Rescue Mode**, forcing the next Add Row to inject an instant playable match.

---

## 🧩 Zero PRNG / Rule-Based Board Construction

- **No Random Number Generators**: Zero `Math.random()` or PRNGs are used.
- **Constructive Pair Layout**: Boards are constructed directly from target pair sets mapped to deterministic index layout templates.
- **Multiple Layout Templates per Level**: Selected deterministically by `attemptIndex` ($0, 1, 2, \dots$), ensuring distinct replayable board layouts per attempt while remaining 100% deterministic.

---

## 📊 Deterministic Automated Simulation Suite

The simulation engine models 3 deterministic player profiles:
- **Beginner Profile**: Greedy matching, low lookahead, relies more on Add Rows.
- **Average Profile**: Moderate 1-2 step lookahead, balanced match selection.
- **Expert Profile**: Optimal lookahead solver, prioritizes unblocking buried pairs and maximizing chain reactions.

### Benchmark Execution

```bash
# Run CLI simulation benchmark across all 20 levels
npm run dev
# Or click "📊 Run Simulation Suite" in the web application UI
```
