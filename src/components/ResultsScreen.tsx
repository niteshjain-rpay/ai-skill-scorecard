import type { ScoreResult } from '@/lib/types';

interface Props {
  result: ScoreResult;
  skillName: string;
  onShare: () => void;
  onRetake: () => void;
}

const GAP_COLORS: Record<number, string> = {
  2: 'rgba(239,68,68,0.1)',
  6: 'rgba(234,179,8,0.1)',
  10: 'rgba(34,197,94,0.1)',
};

const GAP_BORDER: Record<number, string> = {
  2: 'rgba(239,68,68,0.25)',
  6: 'rgba(234,179,8,0.25)',
  10: 'rgba(34,197,94,0.25)',
};

const GAP_EMOJI: Record<number, string> = {
  2: '🔴',
  6: '🟡',
  10: '🟢',
};

export default function ResultsScreen({ result, skillName, onShare, onRetake }: Props) {
  const { total, classification, phaseScores, topGaps } = result;

  const PHASE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'];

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

        {/* Score hero */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '2rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {skillName && (
            <div style={{ fontSize: '0.78rem', opacity: 0.4, marginBottom: '0.5rem' }}>
              {skillName}
            </div>
          )}

          <div
            style={{
              fontSize: 'clamp(4rem, 12vw, 5.5rem)',
              fontWeight: 900,
              lineHeight: 1,
              background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.25rem',
            }}
          >
            {total}
          </div>

          <div style={{ opacity: 0.35, fontSize: '0.85rem', marginBottom: '1rem' }}>out of 100</div>

          <div
            style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.12)',
              padding: '0.4rem 1.25rem',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            {classification.emoji} {classification.label}
          </div>
        </div>

        {/* Phase breakdown */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.4,
              marginBottom: '1rem',
            }}
          >
            Score by phase
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {phaseScores.map((phase, i) => (
              <div key={phase.phaseId}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.83rem',
                    marginBottom: '0.35rem',
                  }}
                >
                  <span>{phase.label}</span>
                  <span style={{ opacity: 0.45 }}>{phase.percentage}%</span>
                </div>
                <div
                  style={{
                    height: '6px',
                    background: 'rgba(255,255,255,0.07)',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${phase.percentage}%`,
                      height: '100%',
                      background: PHASE_COLORS[i],
                      borderRadius: '3px',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 3 gaps */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.4,
              marginBottom: '1rem',
            }}
          >
            Top gaps to fix
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {topGaps.map((gap) => (
              <div
                key={gap.dimension}
                style={{
                  background: GAP_COLORS[gap.score] ?? 'rgba(255,255,255,0.05)',
                  border: `1px solid ${GAP_BORDER[gap.score] ?? 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '8px',
                  padding: '0.85rem 1rem',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  {GAP_EMOJI[gap.score]} {gap.dimension}
                </div>
                <div style={{ opacity: 0.6, fontSize: '0.8rem', lineHeight: 1.5 }}>
                  {gap.insight}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onShare}
            style={{
              flex: 1,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              color: 'white',
              border: 'none',
              padding: '0.85rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Share Card →
          </button>
          <button
            onClick={onRetake}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '0.85rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retake
          </button>
        </div>
      </div>
    </div>
  );
}
