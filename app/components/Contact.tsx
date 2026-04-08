'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';

const CONTACTS = [
  { id: 'email',    protocol: 'SMTP',  label: 'Email',    value: 'parth.gupta91250@gmail.com', href: 'mailto:parth.gupta91250@gmail.com', color: '#00F5FF', ping: 12, icon: '✉', accent: 'CHANNEL_01' },
  { id: 'github',   protocol: 'GIT',   label: 'GitHub',   value: 'github.com/zyph-parth',       href: 'https://github.com/zyph-parth',    color: '#FF006E', ping: 34, icon: '⌥', accent: 'CHANNEL_02' },
  { id: 'linkedin', protocol: 'HTTPS', label: 'LinkedIn', value: 'linkedin.com/in/parth-gupta-0a3028324', href: 'https://www.linkedin.com/in/parth-gupta-0a3028324', color: '#ADFF2F', ping: 28, icon: '◈', accent: 'CHANNEL_03' },
];

const TICKER_ITEMS = ['NEXT.JS 14','REACT 18','TYPESCRIPT','FRAMER MOTION','PYTHON','PYTORCH','FASTAPI','CHROMADB','NODE.JS','MONGODB','TAILWIND CSS','D3.JS','CANVAS API','REDUX TOOLKIT','DOCKER','GIT'];

// ── PARTICLE FIELD ────────────────────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let W = canvas.width = canvas.offsetWidth;
    let H = canvas.height = canvas.offsetHeight;
    const colors = ['#00F5FF', '#FF006E', '#ADFF2F', '#A78BFA'];
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 1.5 + 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.5 + 0.1,
    }));
    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 80) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,245,255,${0.04 * (1 - d / 80)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
}

// ── GLITCH TEXT ───────────────────────────────────────────────────────────
function GlitchText({ text, color = '#00F5FF' }: { text: string; color?: string }) {
  const [glitching, setGlitching] = useState(false);
  useEffect(() => {
    const run = () => {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 180);
      setTimeout(run, 3000 + Math.random() * 4000);
    };
    const t = setTimeout(run, Math.random() * 2000);
    return () => clearTimeout(t);
  }, []);
  return (
    <span style={{ position: 'relative', display: 'inline-block', color, textShadow: `0 0 40px ${color}80` }}>
      {text}
      {glitching && (
        <>
          <span style={{ position: 'absolute', inset: 0, color: '#FF006E', clipPath: 'inset(20% 0 55% 0)', transform: 'translateX(-4px)', mixBlendMode: 'screen', pointerEvents: 'none' }}>{text}</span>
          <span style={{ position: 'absolute', inset: 0, color: '#ADFF2F', clipPath: 'inset(58% 0 8% 0)', transform: 'translateX(4px)', mixBlendMode: 'screen', pointerEvents: 'none' }}>{text}</span>
        </>
      )}
    </span>
  );
}

// ── TICKER ────────────────────────────────────────────────────────────────
function Ticker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div style={{ overflow: 'hidden', position: 'relative', borderTop: '1px solid rgba(0,245,255,0.08)', borderBottom: '1px solid rgba(0,245,255,0.08)', padding: '10px 0', background: 'rgba(0,245,255,0.02)' }}>
      <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        style={{ display: 'flex', gap: 0, whiteSpace: 'nowrap', willChange: 'transform' }}>
        {items.map((item, i) => (
          <span key={i} style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', letterSpacing: '0.2em', color: i % 3 === 0 ? '#00F5FF' : i % 3 === 1 ? '#FF006E' : '#ADFF2F', opacity: 0.45, paddingRight: 40 }}>
            {item} <span style={{ opacity: 0.3, marginRight: 40 }}>◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ── TERMINAL ──────────────────────────────────────────────────────────────
const LINES = [
  { prefix: '$ ', text: 'ping parth --status', color: '#00F5FF' },
  { prefix: '→ ', text: 'Open to SWE / ML internships', color: '#ADFF2F' },
  { prefix: '→ ', text: 'Available for freelance work', color: '#ADFF2F' },
  { prefix: '→ ', text: 'Based in New Delhi 🇮🇳', color: '#ADFF2F' },
  { prefix: '→ ', text: 'Response time: < 24 hours', color: '#ADFF2F' },
  { prefix: '$ ', text: 'status --verbose', color: '#00F5FF' },
  { prefix: '✓ ', text: 'All 3 channels ONLINE', color: '#FF006E' },
];

function TerminalBlock({ inView }: { inView: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    LINES.forEach((_, i) => { setTimeout(() => setShown(i + 1), 600 + i * 350); });
  }, [inView]);
  return (
    <div style={{ background: 'rgba(2,2,10,0.97)', border: '1px solid rgba(0,245,255,0.12)', borderRadius: 6, padding: '18px 20px', fontFamily: 'JetBrains Mono', fontSize: '0.72rem', position: 'relative', overflow: 'hidden', boxShadow: '0 0 40px rgba(0,245,255,0.06), inset 0 0 60px rgba(0,0,0,0.5)' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,245,255,0.006) 2px,rgba(0,245,255,0.006) 4px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg,transparent,#00F5FF,transparent)', opacity: 0.3 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        {['#FF006E', '#ADFF2F', '#00F5FF'].map((c, i) => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: c, opacity: 0.7, boxShadow: `0 0 6px ${c}` }} />)}
        <span style={{ fontSize: '0.56rem', color: '#5A5A8A', letterSpacing: '0.15em', marginLeft: 8 }}>parth@nsut ~ terminal</span>
      </div>
      <div style={{ color: '#5A5A8A', marginBottom: 8, fontSize: '0.65rem' }}>
        <span style={{ color: '#FF006E' }}>parth</span><span>@nsut</span><span style={{ color: '#ADFF2F' }}> ~</span>
      </div>
      {LINES.slice(0, shown).map((line, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} style={{ color: line.color, lineHeight: 1.9 }}>
          <span style={{ color: '#5A5A8A' }}>{line.prefix}</span>{line.text}
        </motion.div>
      ))}
      {shown > 0 && shown < LINES.length && (
        <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }} style={{ color: '#00F5FF', display: 'inline-block', marginLeft: 2 }}>_</motion.span>
      )}
    </div>
  );
}

// ── RADAR ─────────────────────────────────────────────────────────────────
function Radar({ active }: { active: boolean }) {
  return (
    <div style={{ position: 'relative', width: 170, height: 170, flexShrink: 0 }}>
      {[1, 0.68, 0.38].map((s, i) => (
        <motion.div key={i} animate={{ opacity: [0.1, 0.3, 0.1] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
          style={{ position: 'absolute', left: `${(1 - s) * 50}%`, top: `${(1 - s) * 50}%`, width: `${s * 100}%`, height: `${s * 100}%`, border: '1px solid rgba(0,245,255,0.22)', borderRadius: '50%' }} />
      ))}
      <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '0.5px', background: 'rgba(0,245,255,0.08)' }} />
      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '0.5px', background: 'rgba(0,245,255,0.08)' }} />
      {active && (
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: 0, transformOrigin: 'center' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', width: '46%', height: '1px', transformOrigin: 'left center', background: 'linear-gradient(90deg, rgba(0,245,255,0.95), transparent)', boxShadow: '0 0 8px rgba(0,245,255,0.5)' }} />
        </motion.div>
      )}
      {CONTACTS.map((c, i) => {
        const angle = (i / CONTACTS.length) * Math.PI * 2 - Math.PI / 2;
        const r = 52 + i * 10;
        return (
          <motion.div key={c.id} animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.8, 1] }} transition={{ duration: 2, delay: i * 0.6, repeat: Infinity }}
            style={{ position: 'absolute', left: 85 + r * Math.cos(angle) - 3, top: 85 + r * Math.sin(angle) - 3, width: 6, height: 6, borderRadius: '50%', background: c.color, boxShadow: `0 0 10px ${c.color}, 0 0 20px ${c.color}60` }} />
        );
      })}
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 8, height: 8, borderRadius: '50%', background: '#00F5FF', boxShadow: '0 0 16px #00F5FF, 0 0 40px rgba(0,245,255,0.5)' }} />
    </div>
  );
}

// ── HOLOGRAPHIC 3D CARD ───────────────────────────────────────────────────
function HoloCard({ c, index, inView }: { c: typeof CONTACTS[0]; index: number; inView: boolean }) {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotX = useSpring(useTransform(mouseY, [0, 1], [16, -16]), { stiffness: 300, damping: 25 });
  const rotY = useSpring(useTransform(mouseX, [0, 1], [-20, 20]), { stiffness: 300, damping: 25 });
  const shineX = useTransform(mouseX, [0, 1], ['-40%', '140%']);
  const shineY = useTransform(mouseY, [0, 1], ['-40%', '140%']);
  const [hovered, setHovered] = useState(false);
  const [transmitting, setTransmitting] = useState(false);
  const [connected, setConnected] = useState(false);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }, [mouseX, mouseY]);

  const onLeave = useCallback(() => { mouseX.set(0.5); mouseY.set(0.5); setHovered(false); }, [mouseX, mouseY]);

  const handleConnect = useCallback(() => {
    if (transmitting) return;
    setTransmitting(true);
    setTimeout(() => setConnected(true), 700);
    setTimeout(() => {
      window.open(c.href, c.href.startsWith('mailto') ? '_self' : '_blank');
      setTimeout(() => { setTransmitting(false); setConnected(false); }, 900);
    }, 1400);
  }, [c.href, transmitting]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: -15 }}
      animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
      transition={{ delay: 0.2 + index * 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: '1000px' }}
    >
      <motion.div
        onMouseMove={onMove} onMouseEnter={() => setHovered(true)} onMouseLeave={onLeave}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', position: 'relative' }}
      >
        {/* Drop shadow that moves with tilt */}
        <motion.div
          animate={hovered ? { opacity: 0.7, y: 16, scale: 0.9 } : { opacity: 0, y: 0, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'absolute', inset: 0, borderRadius: 10, background: c.color, filter: 'blur(32px)', opacity: 0, zIndex: -1, transform: 'translateZ(-50px)' }}
        />

        <div style={{
          background: 'linear-gradient(145deg, rgba(13,13,26,0.98), rgba(5,5,14,0.99))',
          border: `1px solid ${c.color}28`,
          borderRadius: 10, padding: '26px 22px',
          position: 'relative', overflow: 'hidden',
          minHeight: 200, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          boxShadow: `0 0 0 1px ${c.color}10, 0 24px 60px rgba(0,0,0,0.7), inset 0 1px 0 ${c.color}18`,
        }}>
          {/* Scanlines */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.18) 2px,rgba(0,0,0,0.18) 4px)', zIndex: 1 }} />

          {/* Holographic shimmer layer */}
          <motion.div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2,
            background: `radial-gradient(ellipse at ${shineX} ${shineY}, ${c.color}1A 0%, transparent 60%)`,
            opacity: hovered ? 1 : 0, transition: 'opacity 0.3s',
          }} />

          {/* Rainbow prismatic top bar */}
          <motion.div
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, #FF006E, #00F5FF, #ADFF2F, #A78BFA, #FF006E)`, backgroundSize: '300% 100%', zIndex: 3 }}
          />

          {/* Corner brackets */}
          <div style={{ position: 'absolute', top: 10, right: 10, width: 18, height: 18, borderTop: `1px solid ${c.color}55`, borderRight: `1px solid ${c.color}55`, zIndex: 3 }} />
          <div style={{ position: 'absolute', bottom: 10, left: 10, width: 18, height: 18, borderBottom: `1px solid ${c.color}55`, borderLeft: `1px solid ${c.color}55`, zIndex: 3 }} />

          {/* Transmitting overlay */}
          <AnimatePresence>
            {transmitting && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'absolute', inset: 0, background: `${c.color}10`, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, backdropFilter: 'blur(6px)', borderRadius: 10 }}>
                <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.4, repeat: Infinity }}
                  style={{ fontFamily: 'JetBrains Mono', fontSize: '0.7rem', color: c.color, letterSpacing: '0.2em', textShadow: `0 0 20px ${c.color}` }}>
                  {connected ? '✓ LINK ESTABLISHED' : 'CONNECTING...'}
                </motion.div>
                <div style={{ width: '65%', height: 2, background: 'rgba(255,255,255,0.08)', borderRadius: 1, overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: connected ? '100%' : '72%' }} transition={{ duration: 0.7 }}
                    style={{ height: '100%', background: `linear-gradient(90deg, ${c.color}60, ${c.color})`, boxShadow: `0 0 8px ${c.color}` }} />
                </div>
                {[0, 1, 2].map(r => (
                  <motion.div key={r} animate={{ scale: [1, 2.8], opacity: [0.7, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: r * 0.35 }}
                    style={{ position: 'absolute', width: 18, height: 18, borderRadius: '50%', border: `1px solid ${c.color}`, top: '32%' }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Card content */}
          <div style={{ position: 'relative', zIndex: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.55rem', color: c.color, background: `${c.color}12`, border: `1px solid ${c.color}30`, padding: '2px 8px', borderRadius: 3, letterSpacing: '0.14em' }}>{c.protocol}</span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.48rem', color: `${c.color}55`, letterSpacing: '0.1em' }}>{c.accent}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <motion.span animate={{ opacity: [1, 0.2, 1], scale: [1, 1.5, 1] }} transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.25 }}
                  style={{ width: 5, height: 5, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 6px #ADFF2F', display: 'inline-block' }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.52rem', color: '#ADFF2F', letterSpacing: '0.08em' }}>ONLINE · {c.ping}ms</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              {/* 3D icon */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <motion.div
                  animate={{ rotateY: hovered ? 360 : 0 }}
                  transition={{ duration: 1.4, ease: 'easeInOut' }}
                  style={{ width: 50, height: 50, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, ${c.color}45, ${c.color}08)`, border: `1px solid ${c.color}45`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', color: c.color, textShadow: `0 0 20px ${c.color}`, boxShadow: `0 0 24px ${c.color}22, inset 0 0 20px ${c.color}12`, transformStyle: 'preserve-3d' }}>
                  {c.icon}
                </motion.div>
                {/* Orbit ring */}
                <motion.div animate={{ rotateZ: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: `1px dashed ${c.color}22`, transformStyle: 'preserve-3d', rotateX: 62 }} />
              </div>
              <div>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '1.3rem', color: '#F0F0FF', letterSpacing: '0.04em', lineHeight: 1, textShadow: `0 0 20px ${c.color}35` }}>{c.label}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: 'rgba(232,232,240,0.3)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.value}</div>
              </div>
            </div>
          </div>

          {/* Connect button */}
          <motion.button
            onClick={handleConnect}
            whileHover={{ scale: 1.04, boxShadow: `0 0 30px ${c.color}30` }}
            whileTap={{ scale: 0.96 }}
            style={{ fontFamily: 'JetBrains Mono', fontSize: '0.62rem', letterSpacing: '0.14em', color: c.color, border: `1px solid ${c.color}40`, background: `linear-gradient(135deg, ${c.color}10, ${c.color}05)`, borderRadius: 4, padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', position: 'relative', overflow: 'hidden', zIndex: 4 }}>
            <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.8 }}
              style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, transparent, ${c.color}18, transparent)`, pointerEvents: 'none' }} />
            <motion.span animate={{ x: [0, 5, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.3 }}>→</motion.span>
            ESTABLISH LINK
          </motion.button>

          <div style={{ position: 'absolute', bottom: -18, right: -4, fontFamily: 'Rajdhani', fontWeight: 900, fontSize: '6rem', color: `${c.color}05`, lineHeight: 1, userSelect: 'none', pointerEvents: 'none', zIndex: 0 }}>0{index + 1}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── FLOATING ORBS ─────────────────────────────────────────────────────────
function FloatingOrbs() {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {[
        { size: 520, color: '#00F5FF', x: '-15%', y: '-20%', duration: 18 },
        { size: 420, color: '#FF006E', x: '78%', y: '58%', duration: 22 },
        { size: 320, color: '#A78BFA', x: '38%', y: '78%', duration: 16 },
      ].map((orb, i) => (
        <motion.div key={i}
          animate={{ scale: [1, 1.15, 1], opacity: [0.04, 0.09, 0.04] }}
          transition={{ duration: orb.duration, repeat: Infinity, ease: 'easeInOut', delay: i * 3 }}
          style={{ position: 'absolute', left: orb.x, top: orb.y, width: orb.size, height: orb.size, borderRadius: '50%', background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`, filter: 'blur(40px)' }} />
      ))}
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────
export default function Contact() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="contact" ref={ref} style={{ padding: 'clamp(4rem,10vw,8rem) clamp(1.5rem,8vw,8rem)', position: 'relative', zIndex: 2, overflow: 'hidden' }}>
      <FloatingOrbs />
      <ParticleField />

      {/* Perspective grid */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,245,255,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,255,0.022) 1px,transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none', zIndex: 0 }} />

      <div className="max-w-6xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>

        {/* 2-col grid — section label + hero now live inside the LEFT column */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 52, alignItems: 'start', marginBottom: 60 }}>

          {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, x: -40 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.2, duration: 0.8 }}>

            {/* Section label */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
              style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#00F5FF', letterSpacing: '0.2em' }}>05. CONTACT</span>
              <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,rgba(0,245,255,0.4),transparent)' }} />
            </motion.div>

            {/* Hero */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.1 }} style={{ marginBottom: 40 }}>
              <h2 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(2.8rem,8vw,6rem)', lineHeight: 0.9, letterSpacing: '-0.03em', margin: 0 }}>
                ESTABLISH<br />
                <GlitchText text="CONTACT" color="#00F5FF" />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.12em', verticalAlign: 'middle', marginLeft: 20, display: 'inline-block' }}>3 CHANNELS · ALL ONLINE</span>
              </h2>
              <motion.div initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ delay: 0.65, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: 2, width: 'clamp(200px,40%,400px)', background: 'linear-gradient(90deg, #00F5FF, #FF006E, #ADFF2F)', borderRadius: 1, marginTop: 14, transformOrigin: 'left', boxShadow: '0 0 14px rgba(0,245,255,0.5)' }} />
              <p style={{ fontFamily: 'Outfit', fontSize: '0.95rem', color: 'rgba(232,232,240,0.45)', lineHeight: 1.7, maxWidth: 480, marginTop: 20 }}>
                Actively looking for SWE / ML internships and interesting collaborations. Pick a channel and ping me — I respond fast.
              </p>
            </motion.div>

            {/* Terminal */}
            <TerminalBlock inView={inView} />

            {/* Radar + channel list */}
            <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.1 }}
              style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 24 }}>
              <Radar active={inView} />
              <div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.56rem', color: '#5A5A8A', letterSpacing: '0.18em', marginBottom: 12, textTransform: 'uppercase' as const }}>Channels live</div>
                {CONTACTS.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 1.2 + i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 9 }}>
                    <motion.span animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                      style={{ width: 6, height: 6, borderRadius: '50%', background: c.color, boxShadow: `0 0 8px ${c.color}`, display: 'inline-block' }} />
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: 'rgba(232,232,240,0.45)', letterSpacing: '0.08em' }}>{c.label}</span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.54rem', color: '#ADFF2F', marginLeft: 'auto', paddingLeft: 16 }}>{c.ping}ms</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* ── RIGHT COLUMN — holo cards, now starts at same top as left col ── */}
          <div>
            <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.3 }}
              style={{ fontFamily: 'JetBrains Mono', fontSize: '0.56rem', color: '#5A5A8A', letterSpacing: '0.18em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                style={{ width: 6, height: 6, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 6px #ADFF2F' }} />
              HOVER TO TILT · CLICK TO CONNECT
            </motion.div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {CONTACTS.map((c, i) => <HoloCard key={c.id} c={c} index={i} inView={inView} />)}
            </div>
          </div>

        </div>

        {/* Ticker */}
        <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.4 }} style={{ marginBottom: 36 }}>
          <Ticker />
        </motion.div>

        {/* Footer */}
        <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.5 }}
          style={{ paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.1em' }}>© 2026 PARTH GUPTA</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: 'rgba(0,245,255,0.2)', letterSpacing: '0.1em', margin: '0 12px' }}>·</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.1em' }}>NEXT.JS · FRAMER MOTION · CANVAS API</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 8px #ADFF2F' }} />
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: 'rgba(0,245,255,0.4)', letterSpacing: '0.1em' }}>TRANSMISSION ENCODED · PARTHDEV.TECH</span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}