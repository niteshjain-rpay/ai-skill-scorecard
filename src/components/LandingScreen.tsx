interface Props {
  onStart: () => void;
}

export default function LandingScreen({ onStart }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      {/* Badge */}
      <div
        style={{
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          display: 'inline-block',
          padding: '0.3rem 1.25rem',
          borderRadius: '999px',
          fontSize: '0.7rem',
          fontWeight: 800,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          marginBottom: '1.75rem',
        }}
      >
        AI Skill Scorecard
      </div>

      {/* Headline */}
      <h1
        style={{
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          fontWeight: 900,
          lineHeight: 1.1,
          marginBottom: '1.25rem',
          background: 'linear-gradient(135deg, #ffffff 40%, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          maxWidth: '600px',
        }}
      >
        Is your AI feature built to last?
      </h1>

      {/* Subheading */}
      <p
        style={{
          opacity: 0.6,
          maxWidth: '400px',
          marginBottom: '2.5rem',
          fontSize: '1rem',
          lineHeight: 1.6,
        }}
      >
        10 questions. 3 minutes. Find out if your AI implementation has what it takes to survive production.
      </p>

      {/* CTA */}
      <button
        onClick={onStart}
        style={{
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          color: 'white',
          border: 'none',
          padding: '0.9rem 2.75rem',
          borderRadius: '999px',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 0 40px rgba(99,102,241,0.4)',
          marginBottom: '2.5rem',
        }}
      >
        Rate My AI Skill →
      </button>

      {/* Trust signals */}
      <div style={{ display: 'flex', gap: '2rem', opacity: 0.4, fontSize: '0.82rem' }}>
        <span>⚡ 3 minutes</span>
        <span>🔒 No login</span>
        <span>📊 Instant results</span>
      </div>
    </div>
  );
}
