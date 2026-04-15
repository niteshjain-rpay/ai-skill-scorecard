import type { ScoreResult } from '@/lib/types';

interface Props {
  result: ScoreResult;
  skillName: string;
  onBack: () => void;
}

const PHASE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'];

export default function ShareCard({ result, skillName, onBack }: Props) {
  const { total, classification, phaseScores } = result;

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
      <div style={{ width: '100%', maxWidth: '680px' }}>

        <div
          style={{
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.4,
            marginBottom: '1rem',
            textAlign: 'center',
          }}
        >
          Screenshot this card and share to LinkedIn
        </div>

        {/* The shareable card — fixed aspect ratio ~1200×630 */}
        <div
          id="share-card"
          style={{
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a0f2e 100%)',
            border: '1px solid rgba(168,85,247,0.25)',
            borderRadius: '16px',
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
            aspectRatio: '1200 / 630',
          }}
        >
          {/* Decorative glow */}
          <div
            style={{
              position: 'absolute',
              top: '-80px',
              right: '-80px',
              width: '240px',
              height: '240px',
              background: 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Left column: score */}
          <div style={{ textAlign: 'center', flexShrink: 0, minWidth: '130px' }}>
            <div
              style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.35, marginBottom: '0.25rem' }}
            >
              AI Skill Score
            </div>
            <div
              style={{
                fontSize: 'clamp(3rem, 8vw, 4.5rem)',
                fontWeight: 900,
                lineHeight: 1,
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '0.2rem',
              }}
            >
              {total}
            </div>
            <div style={{ fontSize: '0.68rem', opacity: 0.3, marginBottom: '0.75rem' }}>/ 100</div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.68rem',
                fontWeight: 700,
                display: 'inline-block',
              }}
            >
              {classification.emoji} {classification.label}
            </div>
          </div>

          {/* Vertical divider */}
          <div style={{ width: '1px', background: 'rgba(255,255,255,0.07)', alignSelf: 'stretch', flexShrink: 0 }} />

          {/* Right column: breakdown */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {skillName && (
              <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.4, marginBottom: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {skillName}
              </div>
            )}
            <div style={{ fontSize: 'clamp(0.85rem, 2vw, 1rem)', fontWeight: 800, marginBottom: '1.1rem', color: '#ffffff' }}>
              My AI Skill Scorecard
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {phaseScores.map((phase, i) => (
                <div key={phase.phaseId} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.76rem' }}>
                  <span style={{ width: '80px', opacity: 0.5, flexShrink: 0 }}>{phase.label}</span>
                  <div
                    style={{
                      flex: 1,
                      height: '4px',
                      background: 'rgba(255,255,255,0.07)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${phase.percentage}%`,
                        height: '100%',
                        background: PHASE_COLORS[i],
                        borderRadius: '2px',
                      }}
                    />
                  </div>
                  <span style={{ opacity: 0.4, width: '32px', textAlign: 'right', flexShrink: 0 }}>
                    {phase.percentage}%
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.65rem', opacity: 0.25 }}>
              aiskillscore.dev · Rate your AI skill in 3 minutes
            </div>
          </div>
        </div>

        {/* Back button */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              color: 'rgba(255,255,255,0.4)',
              border: 'none',
              fontSize: '0.85rem',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
            }}
          >
            ← Back to Results
          </button>
        </div>
      </div>
    </div>
  );
}
