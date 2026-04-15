export interface AnswerOption {
  tier: 'experimental' | 'developing' | 'production';
  label: string;
  description: string;
  score: 2 | 6 | 10;
  insight: string;
}

export interface Question {
  id: string;
  dimension: string;
  question: string;
  answers: [AnswerOption, AnswerOption, AnswerOption]; // always exactly 3
}

export interface Phase {
  id: string;
  label: string;
  questions: Question[];
}

export interface QuestionsData {
  phases: Phase[];
}

export interface FlatQuestion extends Question {
  phaseLabel: string;
  phaseId: string;
}

export interface PhaseScore {
  phaseId: string;
  label: string;
  percentage: number; // 0–100
}

export interface Gap {
  dimension: string;
  score: number;
  insight: string;
}

export interface Classification {
  label: string;
  emoji: string;
}

export interface ScoreResult {
  total: number;
  classification: Classification;
  phaseScores: PhaseScore[];
  topGaps: Gap[];
}

export interface SavedProgress {
  answers: number[];
  skillName: string;
  description: string;
  currentQuestion: number;
}
