import type { QuestionsData, PhaseScore, Gap, Classification, ScoreResult } from './types';
import rawData from '../data/questions.json';

const data = rawData as QuestionsData;

// Flat list of all questions in phase order
const allQuestions = data.phases.flatMap((p) => p.questions);

export function computeTotal(answers: number[]): number {
  return answers.reduce((sum, s) => sum + s, 0);
}

export function classify(total: number): Classification {
  if (total <= 40) return { label: 'Experimental Chaos', emoji: '⚠️' };
  if (total <= 70) return { label: 'Emerging Structure', emoji: '⚙️' };
  if (total <= 90) return { label: 'Production Ready', emoji: '✅' };
  return { label: 'System-Level AI', emoji: '🚀' };
}

export function computePhaseScores(answers: number[]): PhaseScore[] {
  let offset = 0;
  return data.phases.map((phase) => {
    const phaseAnswers = answers.slice(offset, offset + phase.questions.length);
    const score = phaseAnswers.reduce((sum, s) => sum + s, 0);
    const maxScore = phase.questions.length * 10;
    offset += phase.questions.length;
    return {
      phaseId: phase.id,
      label: phase.label,
      percentage: Math.round((score / maxScore) * 100),
    };
  });
}

export function getTopGaps(answers: number[]): Gap[] {
  const dimensionScores = allQuestions.map((q, i) => {
    const score = answers[i];
    const answerOption = q.answers.find((a) => a.score === score) ?? q.answers[0];
    return {
      dimension: q.dimension,
      score,
      insight: answerOption.insight,
    };
  });

  return [...dimensionScores].sort((a, b) => a.score - b.score).slice(0, 3);
}

export function computeScore(answers: number[]): ScoreResult {
  const total = computeTotal(answers);
  return {
    total,
    classification: classify(total),
    phaseScores: computePhaseScores(answers),
    topGaps: getTopGaps(answers),
  };
}
