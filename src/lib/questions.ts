import type { QuestionsData, FlatQuestion } from './types';
import rawData from '../data/questions.json';

const data = rawData as QuestionsData;

export const flatQuestions: FlatQuestion[] = data.phases.flatMap((phase) =>
  phase.questions.map((q) => ({
    ...q,
    phaseLabel: phase.label,
    phaseId: phase.id,
  }))
);

export const TOTAL_QUESTIONS = flatQuestions.length; // 10

// Phase question counts in order: [3, 3, 2, 2]
export const phases = data.phases.map((p) => ({
  id: p.id,
  label: p.label,
  count: p.questions.length,
}));
