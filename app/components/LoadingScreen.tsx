'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

/* ─── PHASE SEQUENCE ──────────────────────────────────────────────────
   0 → black boot
   1 → scanline flicker ON
   2 → matrix code rain starts
   3 → terminal system lines print
   4 → giant PG logo glitch-reveals
   5 → "parthdev.tech" slams in
   6 → progress bar + system stats
   7 → SHATTER / explosive exit
   8 → DONE (unmount)
───────────────────────────────────────────────────────────────────── */

const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&<>[]{}パルスデータシステム初期化';

type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

// ── Matrix Rain Canvas ──────────────────────────────────────────────
function MatrixRain({ active, fading }: { active: boolean; fading: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const fontSize = 14;
    const cols = Math.floor(canvas.width / fontSize);
    const drops = Array.from({ length: cols }, () => Math.random() * -100);
    const opacities = Array.from({ length: cols }, () => Math.random() * 0.5 + 0.3);

    let frameCount = 0;
    const draw = () => {
      frameCount++;
      ctx.fillStyle = 'rgba(4, 4, 10, 0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drops.forEach((y, i) => {
        const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        const isHead = drops[i] * fontSize < canvas.height * 0.15;
        ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;
        ctx.fillStyle = isHead
          ? `rgba(220, 255, 255, ${opacities[i]})`
          : `rgba(0, 245, 255, ${opacities[i] * 0.6})`;
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        drops[i] += Math.random() * 0.5 + 0.3;
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
          opacities[i] = Math.random() * 0.5 + 0.3;
        }
      });
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        opacity: fading ? 0 : 1,
        transition: 'opacity 1.2s ease',
        pointerEvents: 'none',
      }}
    />
  );
}

// ── Particle Shockwave Canvas ────────────────────────────────────────
function ShockwaveCanvas({ trigger }: { trigger: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Shard particles
    const particles: {
      x: number; y: number;
      vx: number; vy: number;
      size: number; opacity: number;
      color: string; rotation: number; rotV: number;
    }[] = [];
    const colors = ['#00F5FF', '#FF006E', '#ADFF2F', '#ffffff'];

    for (let i = 0; i < 200; i++) {
      const angle = (Math.PI * 2 * i) / 200 + Math.random() * 0.1;
      const speed = Math.random() * 18 + 6;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 6 + 2,
        opacity: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.3,
      });
    }

    // Ring expand
    let ringR = 0;
    let ringOpacity = 1;
    let raf: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // expanding rings
      [0, 50, 120].forEach(offset => {
        const r = ringR - offset;
        if (r > 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 245, 255, ${ringOpacity * 0.5})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
      ringR += 30;
      ringOpacity = Math.max(0, 1 - ringR / (canvas.width * 0.8));

      // shards
      particles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color + Math.round(p.opacity * 255).toString(16).padStart(2, '0');
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.4);
        ctx.restore();
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3;
        p.vx *= 0.98;
        p.opacity -= 0.018;
        p.rotation += p.rotV;
      });

      if (ringOpacity > 0 || particles.some(p => p.opacity > 0)) {
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [trigger]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, zIndex: 20, pointerEvents: 'none' }}
    />
  );
}

// ── TERMINAL LINES ───────────────────────────────────────────────────
const TERMINAL_LINES = [
  { text: 'BIOS v3.14.159 — Parth Systems Corp.', color: '#5A5A8A', delay: 0 },
  { text: 'CPU: Neural Engine 8-Core @ 4.2 GHz', color: '#5A5A8A', delay: 120 },
  { text: 'RAM: 32 GB DDR5 — INIT OK', color: '#5A5A8A', delay: 240 },
  { text: 'GPU: ML Accelerator — DETECTED', color: '#5A5A8A', delay: 360 },
  { text: '▶ Mounting filesystem...', color: '#00F5FF', delay: 500 },
  { text: '▶ Loading ML inference engine...', color: '#00F5FF', delay: 680 },
  { text: '▶ Establishing neural pathways...', color: '#00F5FF', delay: 860 },
  { text: '▶ Injecting creativity protocols...', color: '#00F5FF', delay: 1040 },
  { text: '✓ SYSTEM READY — WELCOME TO PARTHDEV.TECH', color: '#ADFF2F', delay: 1300 },
];

function TerminalLines({ active }: { active: boolean }) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);

  useEffect(() => {
    if (!active) return;
    const timers = TERMINAL_LINES.map((line, i) =>
      setTimeout(() => setVisibleLines(prev => [...prev, i]), line.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, [active]);

  if (!active && visibleLines.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20%',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'min(600px, 90vw)',
      zIndex: 10,
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 'clamp(10px, 1.5vw, 13px)',
    }}>
      {TERMINAL_LINES.map((line, i) =>
        visibleLines.includes(i) ? (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              color: line.color,
              marginBottom: '4px',
              letterSpacing: '0.04em',
            }}
          >
            {line.text}
          </motion.div>
        ) : null
      )}
    </div>
  );
}

// ── GLITCH TEXT ──────────────────────────────────────────────────────
function GlitchLogo({ visible }: { visible: boolean }) {
  const [glitchActive, setGlitchActive] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 100 + Math.random() * 150);
    }, 300 + Math.random() * 400);
    return () => clearInterval(interval);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.3 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 12,
            flexDirection: 'column',
            gap: '0px',
          }}
        >
          <div style={{ position: 'relative' }}>
            {/* Shadow/ghost layers for glitch */}
            {glitchActive && (
              <>
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  fontFamily: 'Rajdhani, sans-serif',
                  fontWeight: 700,
                  fontSize: 'clamp(100px, 22vw, 220px)',
                  lineHeight: 0.85,
                  color: '#FF006E',
                  opacity: 0.7,
                  transform: `translate(${(Math.random() - 0.5) * 12}px, ${(Math.random() - 0.5) * 6}px)`,
                  clipPath: `inset(${Math.random() * 40}% 0 ${Math.random() * 40}% 0)`,
                  userSelect: 'none',
                }}>PG</div>
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  fontFamily: 'Rajdhani, sans-serif',
                  fontWeight: 700,
                  fontSize: 'clamp(100px, 22vw, 220px)',
                  lineHeight: 0.85,
                  color: '#00F5FF',
                  opacity: 0.7,
                  transform: `translate(${(Math.random() - 0.5) * 12}px, ${(Math.random() - 0.5) * 6}px)`,
                  clipPath: `inset(${Math.random() * 40}% 0 ${Math.random() * 40}% 0)`,
                  userSelect: 'none',
                }}>PG</div>
              </>
            )}
            <div style={{
              fontFamily: 'Rajdhani, sans-serif',
              fontWeight: 700,
              fontSize: 'clamp(100px, 22vw, 220px)',
              lineHeight: 0.85,
              color: '#E8E8F0',
              letterSpacing: '-0.04em',
              textShadow: glitchActive
                ? '0 0 40px rgba(0,245,255,0.8), 0 0 80px rgba(0,245,255,0.4)'
                : '0 0 60px rgba(0,245,255,0.3)',
              userSelect: 'none',
              position: 'relative',
            }}>PG</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── DOMAIN SLAM ──────────────────────────────────────────────────────
function DomainReveal({ visible, phase }: { visible: boolean; phase: Phase }) {
  const [chars, setChars] = useState<string[]>([]);
  const domain = 'parthdev.tech';

  useEffect(() => {
    if (!visible) return;
    // Scramble then resolve each char
    const final = domain.split('');
    const displayed = Array(final.length).fill('_');
    setChars([...displayed]);

    final.forEach((char, i) => {
      let iter = 0;
      const maxIter = 8 + i * 3;
      const interval = setInterval(() => {
        displayed[i] = iter < maxIter
          ? MATRIX_CHARS[Math.floor(Math.random() * 36)]
          : char;
        setChars([...displayed]);
        iter++;
        if (iter > maxIter + 2) clearInterval(interval);
      }, 40);
    });
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -60, scale: 1.1 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 14,
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Domain name */}
          <div style={{
            fontFamily: 'Rajdhani, sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(36px, 8vw, 80px)',
            letterSpacing: '0.06em',
            color: '#00F5FF',
            textShadow: '0 0 40px rgba(0,245,255,0.6), 0 0 80px rgba(0,245,255,0.2)',
            display: 'flex',
          }}>
            {chars.map((ch, i) => (
              <span
                key={i}
                style={{
                  color: ch === domain[i]
                    ? (domain.slice(i).startsWith('.tech') && i >= domain.indexOf('.') ? '#ADFF2F' : '#00F5FF')
                    : '#FF006E',
                  transition: 'color 0.1s',
                  textShadow: ch === domain[i] && domain.slice(i).startsWith('.tech') && i >= domain.indexOf('.')
                    ? '0 0 30px rgba(173,255,47,0.8)'
                    : undefined,
                }}
              >
                {ch}
              </span>
            ))}
          </div>

          {/* Sub-tagline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 'clamp(10px, 1.8vw, 14px)',
              color: 'rgba(232,232,240,0.4)',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
            }}
          >
            CS UNDERGRAD · AI ENGINEER · FULL-STACK
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── PROGRESS BAR ─────────────────────────────────────────────────────
function LoadBar({ active, onComplete }: { active: boolean; onComplete: () => void }) {
  const [pct, setPct] = useState(0);
  const [stats, setStats] = useState({ projects: 0, leetcode: 0, cgpa: 0 });

  useEffect(() => {
    if (!active) return;
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 4 + 1.5;
      if (p >= 100) {
        p = 100;
        setPct(100);
        clearInterval(interval);
        setTimeout(onComplete, 400);
      } else {
        setPct(Math.round(p));
      }
      setStats({
        projects: Math.min(4, Math.floor(p / 25)),
        leetcode: Math.min(400, Math.floor(p * 4.0)),
        cgpa: parseFloat(Math.min(8.36, (p / 100) * 8.36).toFixed(2)),
      });
    }, 40);
    return () => clearInterval(interval);
  }, [active, onComplete]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            bottom: '8%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(600px, 90vw)',
            zIndex: 15,
          }}
        >
          {/* Stats row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '12px',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
          }}>
            {[
              { label: 'PROJECTS', val: stats.projects },
              { label: 'LEETCODE', val: stats.leetcode },
              { label: 'CGPA', val: stats.cgpa },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ color: '#00F5FF', fontSize: '18px', fontFamily: 'Rajdhani, sans-serif', fontWeight: 700 }}>
                  {s.val}
                </div>
                <div style={{ color: '#5A5A8A', letterSpacing: '0.1em' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Bar track */}
          <div style={{
            width: '100%',
            height: '2px',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '2px',
            overflow: 'hidden',
            position: 'relative',
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ ease: 'linear' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #00F5FF, #ADFF2F)',
                boxShadow: '0 0 12px rgba(0,245,255,0.6)',
                borderRadius: '2px',
              }}
            />
            {/* Shimmer */}
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute',
                top: 0, left: 0,
                width: '40%', height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
              }}
            />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '8px',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '10px',
            color: '#5A5A8A',
            letterSpacing: '0.1em',
          }}>
            <span>LOADING PORTFOLIO</span>
            <span style={{ color: '#00F5FF' }}>{pct}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── SCANLINE FLICKER ─────────────────────────────────────────────────
function Flicker({ active }: { active: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!active) return;
    let count = 0;
    const flick = () => {
      setVisible(v => !v);
      count++;
      if (count < 16) setTimeout(flick, 40 + Math.random() * 80);
      else setVisible(true);
    };
    flick();
  }, [active]);
  return <div style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.02s', position: 'fixed', inset: 0, zIndex: 0, background: '#04040A' }} />;
}

// ── HEX CORNER ORNAMENTS ─────────────────────────────────────────────
function Corners() {
  const style = (pos: object): React.CSSProperties => ({
    position: 'fixed',
    width: 40, height: 40,
    zIndex: 18,
    ...pos,
  });
  const line = (color = '#00F5FF', opacity = 0.4) => ({ stroke: color, strokeWidth: 1.5, fill: 'none', opacity });
  return (
    <>
      {[
        { top: 16, left: 16 },
        { top: 16, right: 16 },
        { bottom: 16, left: 16 },
        { bottom: 16, right: 16 },
      ].map((pos, i) => (
        <div key={i} style={style(pos)}>
          <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <polyline points={i === 0 ? '20,4 4,4 4,20' : i === 1 ? '20,4 36,4 36,20' : i === 2 ? '4,20 4,36 20,36' : '36,20 36,36 20,36'} {...line()} />
          </svg>
        </div>
      ))}
    </>
  );
}

// ── MAIN LOADING SCREEN ───────────────────────────────────────────────
export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>(0);
  const next = useCallback((p: Phase) => setPhase(p), []);

  useEffect(() => {
    const t: ReturnType<typeof setTimeout>[] = [];
    t.push(setTimeout(() => next(1), 200));    // flicker
    t.push(setTimeout(() => next(2), 900));    // matrix rain
    t.push(setTimeout(() => next(3), 2400));   // terminal lines
    t.push(setTimeout(() => next(4), 4200));   // PG logo
    t.push(setTimeout(() => next(5), 5400));   // domain reveal
    t.push(setTimeout(() => next(6), 6600));   // progress bar
    return () => t.forEach(clearTimeout);
  }, [next]);

  const handleLoadComplete = useCallback(() => {
    next(7);
    setTimeout(() => {
      next(8);
      setTimeout(onDone, 800);
    }, 900);
  }, [next, onDone]);

  if (phase === 8) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={phase === 7 ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#04040A',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Scanline overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 30,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,245,255,0.012) 2px, rgba(0,245,255,0.012) 4px)',
      }} />

      {/* CRT vignette */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 29,
        background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.7) 100%)',
      }} />

      {/* Flicker */}
      <Flicker active={phase >= 1} />

      {/* Matrix rain */}
      <MatrixRain active={phase >= 2} fading={phase >= 5} />

      {/* Terminal lines */}
      <TerminalLines active={phase === 3} />

      {/* PG Glitch Logo */}
      <GlitchLogo visible={phase === 4} />

      {/* Domain reveal */}
      <DomainReveal visible={phase >= 5 && phase < 7} phase={phase} />

      {/* Progress bar — triggers shatter on complete */}
      <LoadBar active={phase === 6} onComplete={handleLoadComplete} />

      {/* Shockwave on exit */}
      <ShockwaveCanvas trigger={phase === 7} />

      {/* Corner ornaments */}
      <Corners />

      {/* Top status bar */}
      <AnimatePresence>
        {phase >= 2 && phase < 7 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              color: 'rgba(0,245,255,0.45)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: '#ADFF2F',
                boxShadow: '0 0 8px #ADFF2F',
                display: 'inline-block',
              }}
            />
            SYSTEM BOOT — PARTHDEV.TECH
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: '#ADFF2F',
                boxShadow: '0 0 8px #ADFF2F',
                display: 'inline-block',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom left coords */}
      <AnimatePresence>
        {phase >= 2 && phase < 7 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              bottom: 16, left: 20,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '9px',
              color: '#5A5A8A',
              letterSpacing: '0.1em',
              zIndex: 20,
            }}
          >
            28.6139° N, 77.2090° E — NEW DELHI, IND
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom right timestamp */}
      <AnimatePresence>
        {phase >= 2 && phase < 7 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              bottom: 16, right: 20,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '9px',
              color: '#5A5A8A',
              letterSpacing: '0.1em',
              zIndex: 20,
            }}
          >
            {new Date().getFullYear()} · NSUT CSE (AI) · BATCH OF 2028
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
