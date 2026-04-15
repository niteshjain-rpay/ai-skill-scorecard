'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingScreen from '@/components/LandingScreen';
import ContextScreen from '@/components/ContextScreen';
import QuestionScreen from '@/components/QuestionScreen';
import ResultsScreen from '@/components/ResultsScreen';
import ShareCard from '@/components/ShareCard';
import { flatQuestions, TOTAL_QUESTIONS } from '@/lib/questions';
import { computeScore } from '@/lib/scoring';
import { saveProgress, loadProgress, clearProgress } from '@/lib/storage';
import type { ScoreResult } from '@/lib/types';

type Screen = 'landing' | 'context' | 'questions' | 'results' | 'share';

const slideVariants = {
  initial: { opacity: 0, x: 32 },
  animate: { opacity: 1, x: 0 },
  exit:    { opacity: 0, x: -32 },
};

const transition = { duration: 0.22, ease: 'easeInOut' } as const;

export default function Home() {
  const [screen, setScreen]               = useState<Screen>('landing');
  const [skillName, setSkillName]         = useState('');
  const [description, setDescription]    = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers]             = useState<number[]>([]);
  const [result, setResult]               = useState<ScoreResult | null>(null);

  // Restore in-progress session on mount
  useEffect(() => {
    const saved = loadProgress();
    if (saved && saved.currentQuestion > 0 && saved.answers.length > 0) {
      setSkillName(saved.skillName);
      setDescription(saved.description);
      setAnswers(saved.answers);
      setCurrentQuestion(saved.currentQuestion);
      setScreen('questions');
    }
  }, []);

  // Persist progress whenever answers change
  useEffect(() => {
    if (answers.length > 0) {
      saveProgress({ answers, skillName, description, currentQuestion });
    }
  }, [answers, skillName, description, currentQuestion]);

  function handleStart() {
    setScreen('context');
  }

  function handleContextSubmit(name: string, desc: string) {
    setSkillName(name);
    setDescription(desc);
    setScreen('questions');
  }

  function handleAnswer(score: number) {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);

    if (currentQuestion === TOTAL_QUESTIONS - 1) {
      // All questions answered
      const computed = computeScore(newAnswers);
      setResult(computed);
      clearProgress();
      setScreen('results');
    } else {
      setCurrentQuestion((q) => q + 1);
    }
  }

  function handleShare() {
    setScreen('share');
  }

  function handleRetake() {
    setScreen('landing');
    setSkillName('');
    setDescription('');
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
    clearProgress();
  }

  return (
    <AnimatePresence mode="wait">
      {screen === 'landing' && (
        <motion.div key="landing" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <LandingScreen onStart={handleStart} />
        </motion.div>
      )}

      {screen === 'context' && (
        <motion.div key="context" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ContextScreen onSubmit={handleContextSubmit} />
        </motion.div>
      )}

      {screen === 'questions' && (
        <motion.div key={`question-${currentQuestion}`} variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <QuestionScreen
            question={flatQuestions[currentQuestion]}
            currentIndex={currentQuestion}
            totalQuestions={TOTAL_QUESTIONS}
            onNext={handleAnswer}
          />
        </motion.div>
      )}

      {screen === 'results' && result && (
        <motion.div key="results" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ResultsScreen
            result={result}
            skillName={skillName}
            onShare={handleShare}
            onRetake={handleRetake}
          />
        </motion.div>
      )}

      {screen === 'share' && result && (
        <motion.div key="share" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ShareCard result={result} skillName={skillName} onBack={() => setScreen('results')} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
