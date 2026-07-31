export class RescueEngine {
  /**
   * Evaluates whether rescue mechanic is primed based on consecutive failed Add Rows.
   */
  public static isRescueRequired(failedAddRowsCount: number): boolean {
    return failedAddRowsCount >= 2;
  }

  /**
   * Updates failed Add Row tracker when Add Row button is clicked.
   */
  public static onAddRowExecuted(currentFailedCount: number, hadMatchesBeforeAdd: boolean): number {
    if (hadMatchesBeforeAdd) {
      // Player had available matches but chose to add row anyway
      return currentFailedCount + 1;
    }
    // Player was stuck with 0 matches
    return currentFailedCount + 1;
  }

  /**
   * Resets counter on valid match execution.
   */
  public static onMatchExecuted(): number {
    return 0;
  }
}
