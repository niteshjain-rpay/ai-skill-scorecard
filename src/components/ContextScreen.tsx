import { useState } from 'react';

interface Props {
  onSubmit: (skillName: string, description: string) => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '10px',
  padding: '0.85rem 1.1rem',
  color: '#ffffff',
  fontSize: '0.95rem',
  outline: 'none',
};

export default function ContextScreen({ onSubmit }: Props) {
  const [skillName, setSkillName] = useState('');
  const [description, setDescription] = useState('');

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
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div
          style={{
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.4,
            marginBottom: '0.75rem',
          }}
        >
          Optional context
        </div>

        <h2
          style={{
            fontSize: '1.6rem',
            fontWeight: 900,
            marginBottom: '0.6rem',
          }}
        >
          What are you rating?
        </h2>

        <p style={{ opacity: 0.5, marginBottom: '2rem', fontSize: '0.9rem' }}>
          Give your AI feature a name. This personalises your results and share card.
        </p>

        <div style={{ marginBottom: '1.25rem' }}>
          <label
            style={{ display: 'block', fontSize: '0.82rem', opacity: 0.6, marginBottom: '0.5rem' }}
          >
            Skill / Feature name
          </label>
          <input
            style={inputStyle}
            placeholder="e.g. Payment Retry Engine"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            maxLength={60}
          />
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label
            style={{ display: 'block', fontSize: '0.82rem', opacity: 0.6, marginBottom: '0.5rem' }}
          >
            One-line description (optional)
          </label>
          <input
            style={inputStyle}
            placeholder="e.g. Retries failed payments automatically"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={100}
          />
        </div>

        <button
          onClick={() => onSubmit(skillName.trim(), description.trim())}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            color: 'white',
            border: 'none',
            padding: '0.9rem',
            borderRadius: '10px',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            marginBottom: '1rem',
          }}
        >
          Start Assessment →
        </button>

        <button
          onClick={() => onSubmit('', '')}
          style={{
            width: '100%',
            background: 'transparent',
            color: 'rgba(255,255,255,0.35)',
            border: 'none',
            padding: '0.6rem',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Skip — rate anonymously
        </button>
      </div>
    </div>
  );
}
