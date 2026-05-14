export class ComparisonService {
  /**
   * Compares an exact result with an approximate result.
   */
  static compare(exact, approx) {
    const report = {
      exactScore: exact ? exact.score : null,
      approxScore: approx ? approx.score : null,
      exactTime: exact ? exact.executionTime : 0,
      approxTime: approx ? approx.executionTime : 0,
      optimalityGap: 0,
      speedup: 1.0,
      isExactAvailable: !!exact
    };

    if (exact && approx) {
      // Optimality Gap
      const diff = Math.abs(exact.score - approx.score);
      report.optimalityGap = (diff / Math.max(1, exact.score)) * 100;
      
      // Speedup
      if (approx.executionTime > 0) {
        report.speedup = exact.executionTime / approx.executionTime;
      }
    }

    return report;
  }

  /**
   * Generates a tradeoff score (0-100)
   * Higher is better (high quality and high speedup)
   */
  static calculateTradeoffScore(optimalityGap, speedup) {
    const qualityWeight = 0.6;
    const speedWeight = 0.4;
    
    const qualityScore = Math.max(0, 100 - optimalityGap);
    const speedScore = Math.min(100, (speedup / 10) * 100); // 10x speedup is 100 points
    
    return (qualityScore * qualityWeight) + (speedScore * speedWeight);
  }
}
