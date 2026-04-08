'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ROLES = [
  'CS Undergrad @ NSUT',
  'ML Systems Builder',
  'Full-Stack Engineer',
  'AI Enthusiast',
  'Problem Solver',
];

// ─── Skill planets config ───────────────────────────────────────────────────
// orbit: radius in px from center
// speed: seconds for one full revolution
// angle: starting angle in degrees
// projectId: optional section id to scroll to on click
const PLANETS: {
  label: string;
  orbit: number;
  speed: number;
  angle: number;
  projectId?: string;
}[] = [
  { label: 'PyTorch',   orbit: 68,  speed: 14, angle: 0,   projectId: 'projects' },
  { label: 'Next.js',   orbit: 68,  speed: 14, angle: 180, projectId: 'projects' },
  { label: 'FastAPI',   orbit: 104, speed: 22, angle: 60,  projectId: 'projects' },
  { label: 'LangChain', orbit: 104, speed: 22, angle: 240, projectId: 'projects' },
  { label: 'Docker',    orbit: 104, speed: 22, angle: 150, projectId: 'projects' },
  { label: 'RAG',       orbit: 140, speed: 32, angle: 30,  projectId: 'projects' },
  { label: 'Postgres',  orbit: 140, speed: 32, angle: 130, projectId: 'projects' },
  { label: 'RLHF',      orbit: 140, speed: 32, angle: 230, projectId: 'projects' },
  { label: 'React',     orbit: 140, speed: 32, angle: 320, projectId: 'projects' },
];

// ─── TypeWriter ──────────────────────────────────────────────────────────────
function TypeWriter({ texts }: { texts: string[] }) {
  const [textIdx, setTextIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (texts.length === 0) return;
    const current = texts[textIdx] ?? '';
    const isTypingComplete = !deleting && charIdx === current.length;
    const isDeletingComplete = deleting && charIdx === 0;
    const delay = isTypingComplete ? 1800 : deleting ? 40 : 80;

    const timer = setTimeout(() => {
      if (isTypingComplete) { setDeleting(true); return; }
      if (isDeletingComplete) {
        setDeleting(false);
        setTextIdx(i => (i + 1) % texts.length);
        return;
      }
      setCharIdx(i => i + (deleting ? -1 : 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [charIdx, deleting, textIdx, texts]);

  const display = (texts[textIdx] ?? '').slice(0, charIdx);

  return (
    <span>
      {display}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
        style={{ color: 'var(--cyan)' }}
      >
        _
      </motion.span>
    </span>
  );
}

// ─── OrbitSystem ─────────────────────────────────────────────────────────────
function OrbitSystem({ onPlanetClick }: { onPlanetClick: (id?: string) => void }) {
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const [angles, setAngles] = useState<number[]>(
    PLANETS.map(p => p.angle)
  );
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const animate = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000; // seconds

      setAngles(
        PLANETS.map(p => {
          const deg = p.angle + (elapsed / p.speed) * 360;
          return deg % 360;
        })
      );
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const CENTER = 160; // center x/y in the 320×320 SVG viewBox
  const orbits = [...new Set(PLANETS.map(p => p.orbit))].sort((a, b) => a - b);

  return (
    <svg
      viewBox="0 0 320 320"
      width="100%"
      style={{ maxWidth: 320, display: 'block' }}
      aria-label="Skills orbit diagram"
    >
      {/* Orbit rings */}
      {orbits.map(r => (
        <circle
          key={r}
          cx={CENTER}
          cy={CENTER}
          r={r}
          fill="none"
          stroke="rgba(0,245,255,0.08)"
          strokeWidth={1}
        />
      ))}

      {/* Center node */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={28}
        fill="rgba(0,245,255,0.06)"
        stroke="rgba(0,245,255,0.35)"
        strokeWidth={1}
      />
      <text
        x={CENTER}
        y={CENTER - 5}
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontFamily: 'Rajdhani, sans-serif',
          fontWeight: 700,
          fontSize: 13,
          fill: 'var(--cyan)',
          letterSpacing: '0.05em',
        }}
      >
        PG
      </text>
      <text
        x={CENTER}
        y={CENTER + 10}
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 7,
          fill: 'rgba(0,245,255,0.45)',
          letterSpacing: '0.12em',
        }}
      >
        NSUT '28
      </text>

      {/* Planet dots + labels */}
      {PLANETS.map((planet, i) => {
        const rad = (angles[i] ?? planet.angle) * (Math.PI / 180);
        const x = CENTER + planet.orbit * Math.cos(rad);
        const y = CENTER + planet.orbit * Math.sin(rad);
        const isHov = hovered === i;

        return (
          <g
            key={planet.label}
            style={{ cursor: planet.projectId ? 'pointer' : 'default' }}
            onClick={() => onPlanetClick(planet.projectId)}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            {/* Halo on hover */}
            {isHov && (
              <circle
                cx={x}
                cy={y}
                r={14}
                fill="rgba(0,245,255,0.08)"
                stroke="rgba(0,245,255,0.25)"
                strokeWidth={1}
              />
            )}
            {/* Planet body */}
            <circle
              cx={x}
              cy={y}
              r={isHov ? 6 : 5}
              fill={isHov ? 'rgba(0,245,255,0.9)' : 'rgba(0,245,255,0.25)'}
              stroke="rgba(0,245,255,0.5)"
              strokeWidth={1}
              style={{ transition: 'r 0.15s, fill 0.15s' }}
            />
            {/* Label — only show on hover to keep it clean */}
            {isHov && (
              <text
                x={x}
                y={y - 14}
                textAnchor="middle"
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 9,
                  fill: 'rgba(0,245,255,0.9)',
                  letterSpacing: '0.08em',
                  pointerEvents: 'none',
                }}
              >
                {planet.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Always-visible small labels for the closest orbit (most important skills) */}
      {PLANETS.filter(p => p.orbit === 68).map((planet, i) => {
        const globalIdx = PLANETS.indexOf(planet);
        if (hovered === globalIdx) return null; // already shown above
        const rad = (angles[globalIdx] ?? planet.angle) * (Math.PI / 180);
        const x = CENTER + planet.orbit * Math.cos(rad);
        const y = CENTER + planet.orbit * Math.sin(rad);
        // Position label away from center
        const lx = CENTER + (planet.orbit + 18) * Math.cos(rad);
        const ly = CENTER + (planet.orbit + 18) * Math.sin(rad);
        return (
          <text
            key={`lbl-${planet.label}`}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="central"
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 8,
              fill: 'rgba(0,245,255,0.45)',
              letterSpacing: '0.06em',
              pointerEvents: 'none',
            }}
          >
            {planet.label}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────
export default function Hero() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-start"
      style={{ zIndex: 2, padding: '0 clamp(1.5rem, 8vw, 8rem)' }}
    >
      {/* Two-column grid */}
      <div
        className="w-full"
        style={{
          maxWidth: '1200px',
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: 'clamp(2rem, 6vw, 6rem)',
          alignItems: 'center',
        }}
      >
        {/* ── LEFT: existing content ── */}
        <div>
          {/* Pre-header */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.78rem',
              color: 'var(--cyan)',
              letterSpacing: '0.2em',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <span style={{ color: 'var(--magenta)' }}>{'>'}</span>
            <span>HELLO, WORLD - I AM</span>
          </motion.div>

          {/* Main Name */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
          >
            <h1
              style={{
                fontFamily: 'Rajdhani, sans-serif',
                fontWeight: 700,
                fontSize: 'clamp(5rem, 12vw, 11rem)',
                lineHeight: 0.9,
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              <span
                className="glitch"
                data-text="PARTH"
                style={{ color: 'var(--text)', display: 'block' }}
              >
                PARTH
              </span>
              <span
                style={{
                  color: 'transparent',
                  WebkitTextStroke: '1px rgba(0,245,255,0.4)',
                  display: 'block',
                }}
              >
                GUPTA
              </span>
            </h1>
          </motion.div>

          {/* Typing role */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 'clamp(0.9rem, 2.5vw, 1.15rem)',
              color: 'rgba(232,232,240,0.6)',
              marginTop: '24px',
              letterSpacing: '0.04em',
            }}
          >
            <span className="sr-only">
              Roles: CS Undergrad at NSUT, ML Systems Builder, Full-Stack Engineer, AI Enthusiast, Problem Solver.
            </span>
            <span aria-hidden="true">
              <TypeWriter texts={ROLES} />
            </span>
          </motion.div>

          {/* Bio */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            style={{
              maxWidth: '480px',
              marginTop: '20px',
              fontSize: '1rem',
              color: 'rgba(232,232,240,0.45)',
              lineHeight: 1.7,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            Building intelligent systems at the intersection of ML and modern web —
            from recommendation engines to RAG pipelines. NSUT '28.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.6 }}
            className="flex flex-wrap gap-4 mt-10"
          >
            <button
              type="button"
              className="btn-primary"
              onClick={() => scrollToSection('projects')}
            >
              VIEW MY WORK {'->'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => scrollToSection('contact')}
            >
              GET IN TOUCH
            </button>
          </motion.div>

          {/* Quick stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6, duration: 0.6 }}
            className="flex flex-wrap gap-8 mt-14"
          >
            {[
              { val: '8.36',     label: 'CGPA' },
              { val: 'AIR 7549', label: 'JEE Advanced' },
              { val: '400+',     label: 'LeetCode' },
              { val: '4',        label: 'Projects' },
            ].map((s, i) => (
              <div
                key={i}
                style={{ borderLeft: '2px solid rgba(0,245,255,0.2)', paddingLeft: '14px' }}
              >
                <div
                  style={{
                    fontFamily: 'Rajdhani',
                    fontWeight: 700,
                    fontSize: '1.5rem',
                    color: 'var(--cyan)',
                  }}
                >
                  {s.val}
                </div>
                <div
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: '0.65rem',
                    color: 'var(--muted)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── RIGHT: Orbit system ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.0, duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
          style={{
            width: 'clamp(220px, 28vw, 320px)',
            flexShrink: 0,
          }}
        >
          {/* Hint label */}
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.6rem',
              color: 'rgba(0,245,255,0.3)',
              letterSpacing: '0.15em',
              textAlign: 'center',
              marginBottom: '8px',
            }}
          >
            HOVER TO EXPLORE · CLICK TO VIEW PROJECTS
          </div>

          <OrbitSystem onPlanetClick={(id) => id && scrollToSection(id)} />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.6 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: '0.6rem',
            color: 'var(--muted)',
            letterSpacing: '0.15em',
          }}
        >
          SCROLL
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            width: 1,
            height: 40,
            background: 'linear-gradient(to bottom, var(--cyan), transparent)',
          }}
        />
      </motion.div>
    </section>
  );
}