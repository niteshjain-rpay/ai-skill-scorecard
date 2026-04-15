import {
  computeTotal,
  classify,
  computePhaseScores,
  getTopGaps,
  computeScore,
} from '../src/lib/scoring';

// 10 answers, all same tier
const ALL_EXPERIMENTAL = Array(10).fill(2); // total: 20
const ALL_DEVELOPING   = Array(10).fill(6); // total: 60
const ALL_PRODUCTION   = Array(10).fill(10); // total: 100

// Mixed: Q0=10,Q1=6,Q2=2, Q3=10,Q4=6,Q5=2, Q6=10,Q7=6, Q8=10,Q9=2 → total: 64
const MIXED = [10, 6, 2, 10, 6, 2, 10, 6, 10, 2];

describe('computeTotal', () => {
  it('returns 20 for all-experimental answers', () => {
    expect(computeTotal(ALL_EXPERIMENTAL)).toBe(20);
  });

  it('returns 60 for all-developing answers', () => {
    expect(computeTotal(ALL_DEVELOPING)).toBe(60);
  });

  it('returns 100 for all-production answers', () => {
    expect(computeTotal(ALL_PRODUCTION)).toBe(100);
  });

  it('returns 64 for mixed answers', () => {
    expect(computeTotal(MIXED)).toBe(64);
  });
});

describe('classify', () => {
  it('returns Experimental Chaos for score 0', () => {
    expect(classify(0)).toEqual({ label: 'Experimental Chaos', emoji: '⚠️' });
  });

  it('returns Experimental Chaos for score 40 (boundary)', () => {
    expect(classify(40)).toEqual({ label: 'Experimental Chaos', emoji: '⚠️' });
  });

  it('returns Emerging Structure for score 41 (boundary)', () => {
    expect(classify(41)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Emerging Structure for score 60', () => {
    expect(classify(60)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Emerging Structure for score 70 (boundary)', () => {
    expect(classify(70)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Production Ready for score 71 (boundary)', () => {
    expect(classify(71)).toEqual({ label: 'Production Ready', emoji: '✅' });
  });

  it('returns Production Ready for score 90 (boundary)', () => {
    expect(classify(90)).toEqual({ label: 'Production Ready', emoji: '✅' });
  });

  it('returns System-Level AI for score 91 (boundary)', () => {
    expect(classify(91)).toEqual({ label: 'System-Level AI', emoji: '🚀' });
  });

  it('returns System-Level AI for score 100', () => {
    expect(classify(100)).toEqual({ label: 'System-Level AI', emoji: '🚀' });
  });
});

describe('computePhaseScores', () => {
  it('returns 4 phase scores', () => {
    expect(computePhaseScores(ALL_PRODUCTION)).toHaveLength(4);
  });

  it('returns 100% for all-production answers', () => {
    const scores = computePhaseScores(ALL_PRODUCTION);
    scores.forEach((s) => expect(s.percentage).toBe(100));
  });

  it('returns 20% for all-experimental answers (2 out of 10 max per question)', () => {
    const scores = computePhaseScores(ALL_EXPERIMENTAL);
    scores.forEach((s) => expect(s.percentage).toBe(20));
  });

  it('assigns correct phase labels in order', () => {
    const scores = computePhaseScores(ALL_PRODUCTION);
    expect(scores[0].label).toBe('Foundations');
    expect(scores[1].label).toBe('Operations');
    expect(scores[2].label).toBe('Scale');
    expect(scores[3].label).toBe('Intelligence');
  });

  it('computes mixed phase scores correctly', () => {
    // MIXED = [10,6,2, 10,6,2, 10,6, 10,2]
    // Foundations (Q0-2): 10+6+2=18, max=30 → 60%
    // Operations  (Q3-5): 10+6+2=18, max=30 → 60%
    // Scale       (Q6-7): 10+6=16,   max=20 → 80%
    // Intelligence(Q8-9): 10+2=12,   max=20 → 60%
    const scores = computePhaseScores(MIXED);
    expect(scores[0].percentage).toBe(60);
    expect(scores[1].percentage).toBe(60);
    expect(scores[2].percentage).toBe(80);
    expect(scores[3].percentage).toBe(60);
  });
});

describe('getTopGaps', () => {
  it('returns exactly 3 gaps', () => {
    expect(getTopGaps(ALL_DEVELOPING)).toHaveLength(3);
  });

  it('returns the 3 lowest-scoring dimensions', () => {
    // MIXED has 3 scores of 2: Q2 (Reusability), Q5 (Cost & Token Efficiency), Q9 (Compounding Value)
    const gaps = getTopGaps(MIXED);
    expect(gaps.every((g) => g.score === 2)).toBe(true);
  });

  it('includes the dimension name and insight for each gap', () => {
    const gaps = getTopGaps(ALL_EXPERIMENTAL);
    gaps.forEach((g) => {
      expect(g.dimension).toBeTruthy();
      expect(g.insight).toBeTruthy();
    });
  });
});

describe('computeScore', () => {
  it('returns a full ScoreResult', () => {
    const result = computeScore(ALL_DEVELOPING);
    expect(result.total).toBe(60);
    expect(result.classification.label).toBe('Emerging Structure');
    expect(result.phaseScores).toHaveLength(4);
    expect(result.topGaps).toHaveLength(3);
  });
});
