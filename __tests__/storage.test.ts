import { saveProgress, loadProgress, clearProgress } from '../src/lib/storage';
import type { SavedProgress } from '../src/lib/types';

const sample: SavedProgress = {
  answers: [10, 6, 2],
  skillName: 'Payment Retry Engine',
  description: 'Retries failed payments automatically',
  currentQuestion: 3,
};

beforeEach(() => {
  localStorage.clear();
});

describe('saveProgress + loadProgress', () => {
  it('saves and retrieves progress', () => {
    saveProgress(sample);
    expect(loadProgress()).toEqual(sample);
  });

  it('returns null when nothing is saved', () => {
    expect(loadProgress()).toBeNull();
  });

  it('overwrites existing saved progress', () => {
    saveProgress(sample);
    const updated: SavedProgress = { ...sample, currentQuestion: 5, answers: [10, 6, 2, 10, 6] };
    saveProgress(updated);
    expect(loadProgress()).toEqual(updated);
  });

  it('returns null on corrupt JSON', () => {
    localStorage.setItem('ai-skill-scorecard-progress', '{not valid json');
    expect(loadProgress()).toBeNull();
  });
});

describe('clearProgress', () => {
  it('removes saved progress', () => {
    saveProgress(sample);
    clearProgress();
    expect(loadProgress()).toBeNull();
  });

  it('does not throw when nothing is saved', () => {
    expect(() => clearProgress()).not.toThrow();
  });
});
