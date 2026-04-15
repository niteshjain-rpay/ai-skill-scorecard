import { useState } from 'react';
import type { FlatQuestion, AnswerOption } from '@/lib/types';

interface Props {
  question: FlatQuestion;
  currentIndex: number;  // 0-based
  totalQuestions: number;
  onNext: (score: number) => void;
}

export default function QuestionScreen({ question, currentIndex, totalQuestions, onNext }: Props) {
  const [selected, setSelected] = useState<AnswerOption | null>(null);

  const progressPercent = (currentIndex / totalQuestions) * 100;

  function handleSelect(answer: AnswerOption) {
    setSelected(answer);
  }

  function handleNext() {
    if (!selected) return;
    const score = selected.score;
    setSelected(null); // reset for next question
    onNext(score);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '520px' }}>

        {/* Progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <div
            style={{
              flex: 1,
              height: '4px',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                borderRadius: '2px',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span style={{ fontSize: '0.78rem', opacity: 0.45, whiteSpace: 'nowrap' }}>
            {currentIndex + 1} of {totalQuestions}
          </span>
        </div>

        {/* Phase badge */}
        <div
          style={{
            display: 'inline-block',
            background: 'rgba(168,85,247,0.15)',
            border: '1px solid rgba(168,85,247,0.35)',
            color: '#a855f7',
            padding: '0.2rem 0.75rem',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '1rem',
          }}
        >
          {question.phaseLabel}
        </div>

        {/* Question */}
        <h2 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '0.5rem' }}>
          {question.dimension}
        </h2>
        <p style={{ opacity: 0.55, marginBottom: '1.75rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
          {question.question}
        </p>

        {/* Answer options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {question.answers.map((answer, i) => {
            const isSelected = selected?.tier === answer.tier;
            return (
              <button
                key={answer.tier}
                onClick={() => handleSelect(answer)}
                style={{
                  background: isSelected ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isSelected ? 'rgba(99,102,241,0.55)' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: '10px',
                  padding: '1rem 1.25rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  textAlign: 'left',
                  color: '#ffffff',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: isSelected ? '#6366f1' : 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>
                    {answer.label}
                  </div>
                  <div style={{ opacity: 0.5, fontSize: '0.8rem', lineHeight: 1.4 }}>
                    {answer.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Insight (shown after selection) */}
        {selected && (
          <div
            style={{
              background: 'rgba(99,102,241,0.1)',
              borderLeft: '3px solid #6366f1',
              padding: '0.75rem 1rem',
              borderRadius: '0 8px 8px 0',
              fontSize: '0.85rem',
              opacity: 0.85,
              marginBottom: '1.5rem',
              lineHeight: 1.5,
            }}
          >
            💡 {selected.insight}
          </div>
        )}

        {/* Next button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleNext}
            disabled={!selected}
            style={{
              background: selected
                ? 'linear-gradient(135deg, #6366f1, #a855f7)'
                : 'rgba(255,255,255,0.08)',
              color: 'white',
              border: 'none',
              padding: '0.75rem 2.25rem',
              borderRadius: '999px',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: selected ? 'pointer' : 'not-allowed',
              opacity: selected ? 1 : 0.4,
              transition: 'all 0.2s ease',
            }}
          >
            {currentIndex === totalQuestions - 1 ? 'See Results →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
