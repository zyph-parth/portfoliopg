'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

const PROJECTS = [
  {
    id: '01', code: 'PROJ-ALPHA', clearance: 'DECLASSIFIED',
    name: 'RecSonic', tag: 'ML / FULL-STACK', date: 'MAR 2026',
    subtitle: 'AI-Powered Music Recommendation',
    logline: 'Hybrid ML engine. 17,190 songs. Zero cold-start.',
    description: 'Engineered a hybrid recommendation engine fusing Neural Collaborative Filtering, SVD matrix factorization, and cosine similarity across 11 audio features. Features mood-based discovery, language filtering, and an interactive t-SNE constellation map rendered in D3.js.',
    intel: [
      { label: 'ALGORITHM', val: 'NCF + SVD Hybrid' },
      { label: 'DATASET',   val: '17,190 songs × 11 features' },
      { label: 'FRONTEND',  val: 'Audio DNA radar + t-SNE map' },
      { label: 'EXPORT',    val: 'YouTube Music playlist' },
      { label: 'COLD-START',val: 'Mitigated via hybrid signals' },
      { label: 'PREVIEWS',  val: '30s iTunes integration' },
    ],
    stack: ['Python', 'PyTorch', 'FastAPI', 'React', 'scikit-learn', 'D3.js'],
    github: 'https://github.com/zyph-parth/recsonic',
    live: null,
    accent: '#00F5FF',
    threat: 94,
  },
  {
    id: '02', code: 'PROJ-OMEGA', clearance: 'DECLASSIFIED',
    name: 'CodeRAG', tag: 'AI / RAG', date: 'MAR 2026',
    subtitle: 'Codebase Intelligence Assistant',
    logline: 'Index any repo. Query it. Get cited answers.',
    description: 'Architected a full-stack RAG pipeline that ingests entire codebases via hierarchical chunking and vector embeddings. Two-stage retrieval combines ChromaDB dense search with Gemini Embedding 001, with automatic model fallback and precise file-level citations in every response.',
    intel: [
      { label: 'INGESTION', val: 'Hierarchical chunking' },
      { label: 'RETRIEVAL', val: 'Two-stage dense + sparse' },
      { label: 'VECTOR DB', val: 'ChromaDB + Gemini Embeds' },
      { label: 'CITATIONS', val: 'File-level references' },
      { label: 'FALLBACK',  val: 'Auto model switching' },
      { label: 'API',       val: 'FastAPI + React frontend' },
    ],
    stack: ['Python', 'FastAPI', 'React', 'ChromaDB', 'Google Gemini'],
    github: 'https://github.com/zyph-parth/codeRag',
    live: null,
    accent: '#FF006E',
    threat: 88,
  },
  {
    id: '03', code: 'PROJ-NEXUS', clearance: 'PUBLIC',
    name: 'BudgetBuddy', tag: 'FULL-STACK', date: 'JAN–MAR 2026',
    subtitle: 'Smart Group Expense Manager',
    logline: 'Split it. Settle it. Track it. Live.',
    description: 'Group expense tracker built with automated unequal-split calculations and a two-step settlement verification flow. Per-category analytics dashboards and savings goal tracking deployed at a custom domain with a full MongoDB Atlas cloud backend.',
    intel: [
      { label: 'SPLIT ENGINE', val: 'Automated unequal calc' },
      { label: 'VERIFY',       val: 'Two-step settlement' },
      { label: 'ANALYTICS',    val: 'Per-category dashboards' },
      { label: 'GOALS',        val: 'Savings tracking' },
      { label: 'DEPLOY',       val: 'Custom domain live' },
      { label: 'DATABASE',     val: 'MongoDB Atlas' },
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Chart.js'],
    github: null,
    live: 'https://budgetbuddy.parthdev.tech',
    accent: '#ADFF2F',
    threat: 76,
  },
  {
    id: '04', code: 'PROJ-VEIL', clearance: 'PUBLIC',
    name: 'Velora', tag: 'FULL-STACK', date: 'DEC 2025',
    subtitle: 'Feature-Complete Blogging Platform',
    logline: 'Auth from scratch. Posts at scale. Zero compromise.',
    description: 'A complete blogging platform with JWT authentication and role-based access control engineered from the ground up. Global state managed via Redux Toolkit, with tag and category-based content organisation enabling scalable post discovery. Deployed on Vercel.',
    intel: [
      { label: 'AUTH',    val: 'JWT + RBAC from scratch' },
      { label: 'STATE',   val: 'Redux Toolkit global' },
      { label: 'CONTENT', val: 'Tag + category system' },
      { label: 'EDITOR',  val: 'Rich text integration' },
      { label: 'BACKEND', val: 'Appwrite BaaS' },
      { label: 'DEPLOY',  val: 'Vercel CI/CD' },
    ],
    stack: ['React (Vite)', 'Appwrite', 'Redux Toolkit', 'Tailwind CSS', 'JWT'],
    github: null,
    live: 'https://mega-blog-puce-eight.vercel.app',
    accent: '#A78BFA',
    threat: 81,
  },
];

// ── Responsive card offset hook ───────────────────────────────────────────────
function useCardOffset() {
  const [offset, setOffset] = useState(380);
  useEffect(() => {
    const update = () => {
      const cardW = Math.min(480, window.innerWidth * 0.85);
      setOffset(cardW * 0.82);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return offset;
}

// ── Shared ProjectLinks ───────────────────────────────────────────────────────
function ProjectLinks({
  proj,
  size = 'md',
}: {
  proj: typeof PROJECTS[0];
  size?: 'sm' | 'md';
}) {
  const padding  = size === 'sm' ? '9px 18px'  : '10px 20px';
  const fontSize = size === 'sm' ? '0.68rem'   : '0.72rem';
  const radius   = size === 'sm' ? 3            : 2;

  return (
    <div style={{ display: 'flex', gap: size === 'sm' ? 8 : 10, flexWrap: 'wrap' }}>
      {proj.github && (
        <a
          href={proj.github}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          style={{
            fontFamily: 'JetBrains Mono', fontSize, letterSpacing: '0.1em',
            textDecoration: 'none', color: 'rgba(232,232,240,0.7)',
            border: '1px solid rgba(232,232,240,0.15)',
            background: 'rgba(232,232,240,0.04)',
            padding, borderRadius: radius, transition: 'all 0.2s',
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLAnchorElement).style.color = '#fff';
            (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.08)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(232,232,240,0.7)';
            (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(232,232,240,0.04)';
          }}
        >
          ⌥ GITHUB REPO
        </a>
      )}
      {proj.live && (
        <a
          href={proj.live}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          style={{
            fontFamily: 'JetBrains Mono', fontSize, letterSpacing: '0.1em',
            textDecoration: 'none', color: proj.accent,
            border: `1px solid ${proj.accent}50`,
            background: `${proj.accent}0C`,
            padding, borderRadius: radius, transition: 'all 0.2s',
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = `${proj.accent}20`; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = `${proj.accent}0C`; }}
        >
          ↗ LIVE DEMO
        </a>
      )}
    </div>
  );
}

// ── ThreatMeter ───────────────────────────────────────────────────────────────
// Single source of truth — used by both DossierOverlay and StageCard.
// `triggerAnimate` forces the bar to animate on mount (used in StageCard
// where inView is always true when the card is active).
function ThreatMeter({
  val,
  color,
  inView,
  triggerAnimate = false,
}: {
  val: number;
  color: string;
  inView: boolean;
  triggerAnimate?: boolean;
}) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#5A5A8A', letterSpacing: '0.12em' }}>
          COMPLEXITY INDEX
        </span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color }}>{val}%</span>
      </div>
      <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={inView || triggerAnimate ? { width: `${val}%` } : {}}
          transition={{ duration: triggerAnimate ? 1.4 : 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
          style={{
            height: '100%',
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: `0 0 10px ${color}`,
          }}
        />
      </div>
    </div>
  );
}

// ── DossierOverlay ────────────────────────────────────────────────────────────
function DossierOverlay({ proj, onClose }: { proj: typeof PROJECTS[0]; onClose: () => void }) {
  const [decoding, setDecoding]       = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    setDecoding(true);
    setShowContent(false);
    const t1 = setTimeout(() => setDecoding(false),    900);
    const t2 = setTimeout(() => setShowContent(true), 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [proj.id]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(2,2,8,0.97)', zIndex: 1000,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: 'clamp(1rem,3vw,2.5rem)', overflowY: 'auto',
        backdropFilter: 'blur(12px)',
      }}
    >
      <AnimatePresence>
        {decoding && (
          <motion.div
            initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
          >
            <motion.div
              animate={{ opacity: [0, 1, 0, 1, 0, 1] }}
              transition={{ duration: 0.8, times: [0, 0.1, 0.3, 0.5, 0.7, 1] }}
              style={{ fontFamily: 'JetBrains Mono', fontSize: 'clamp(0.8rem,2vw,1rem)', color: proj.accent, letterSpacing: '0.3em', textAlign: 'center' }}
            >
              DECRYPTING DOSSIER...
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0.92, y: 32, opacity: 0 }}
        animate={showContent ? { scale: 1, y: 0, opacity: 1 } : { scale: 0.92, y: 32, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 900, zIndex: 5, flexShrink: 0 }}
      >
        <div style={{ background: '#05050F', border: `1px solid ${proj.accent}30`, borderRadius: 6, display: 'flex', flexDirection: 'column', maxHeight: '86vh' }}>

          {/* ── Close header ── */}
          <div style={{
            flexShrink: 0,
            background: `${proj.accent}0C`,
            borderBottom: `1px solid ${proj.accent}20`,
            padding: '14px 28px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10,
            borderRadius: '6px 6px 0 0',
            backdropFilter: 'blur(16px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color: proj.accent, letterSpacing: '0.2em' }}>{proj.code}</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#ADFF2F', background: 'rgba(173,255,47,0.1)', border: '1px solid rgba(173,255,47,0.25)', padding: '2px 10px', borderRadius: 2, letterSpacing: '0.12em' }}>
                ● {proj.clearance}
              </span>
            </div>
            <button
              onClick={onClose}
              style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color: 'rgba(232,232,240,0.5)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 2, padding: '6px 16px', cursor: 'pointer', letterSpacing: '0.1em', transition: 'all 0.2s' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color       = '#FF006E';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,0,110,0.4)';
                (e.currentTarget as HTMLButtonElement).style.background  = 'rgba(255,0,110,0.06)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color       = 'rgba(232,232,240,0.5)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.12)';
                (e.currentTarget as HTMLButtonElement).style.background  = 'rgba(255,255,255,0.03)';
              }}
            >
              ✕ CLOSE [ESC]
            </button>
          </div>

          {/* ── Scrollable content ── */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <div style={{ padding: 'clamp(20px,4vw,40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 32 }}>

              {/* Left column */}
              <div>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '0.75rem', color: proj.accent, letterSpacing: '0.25em', marginBottom: 8 }}>{proj.tag} / {proj.date}</div>
                <h2 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(3rem,7vw,5rem)', color: '#E8E8F0', lineHeight: 0.9, letterSpacing: '-0.03em', marginBottom: 12 }}>{proj.name}</h2>
                <div style={{ fontFamily: 'Outfit', fontSize: '0.95rem', color: 'rgba(232,232,240,0.4)', marginBottom: 20, fontStyle: 'italic' }}>{proj.subtitle}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.85rem', color: proj.accent, letterSpacing: '0.02em', marginBottom: 20, paddingLeft: 12, borderLeft: `3px solid ${proj.accent}`, lineHeight: 1.5 }}>
                  "{proj.logline}"
                </div>
                <p style={{ fontFamily: 'Outfit', fontSize: '0.9rem', color: 'rgba(232,232,240,0.55)', lineHeight: 1.8, marginBottom: 24 }}>{proj.description}</p>
                <ThreatMeter val={proj.threat} color={proj.accent} inView={showContent} />
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.15em', marginBottom: 10 }}>TECH STACK</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {proj.stack.map(t => (
                      <span key={t} style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color: proj.accent, background: `${proj.accent}0C`, border: `1px solid ${proj.accent}25`, padding: '3px 10px', borderRadius: 2 }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ marginTop: 28 }}>
                  <ProjectLinks proj={proj} size="md" />
                </div>
              </div>

              {/* Right column */}
              <div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.2em', marginBottom: 16, paddingBottom: 10, borderBottom: `1px solid ${proj.accent}15` }}>INTELLIGENCE SUMMARY</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {proj.intel.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 16 }}
                      animate={showContent ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: 0.1 + i * 0.08 }}
                      style={{ display: 'flex', borderBottom: `1px solid ${proj.accent}08`, padding: '12px 0', gap: 16 }}
                    >
                      <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.12em', minWidth: 100, flexShrink: 0, paddingTop: 2 }}>{item.label}</div>
                      <div style={{ fontFamily: 'Outfit', fontSize: '0.88rem', color: 'rgba(232,232,240,0.7)' }}>{item.val}</div>
                    </motion.div>
                  ))}
                </div>
                <motion.div
                  initial={{ opacity: 0 }} animate={showContent ? { opacity: 1 } : {}} transition={{ delay: 0.8 }}
                  style={{ marginTop: 28, background: `${proj.accent}06`, border: `1px solid ${proj.accent}15`, borderRadius: 4, padding: '20px', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ position: 'absolute', top: -20, right: -20, fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '6rem', color: `${proj.accent}06`, userSelect: 'none', lineHeight: 1 }}>{proj.id}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#5A5A8A', letterSpacing: '0.15em', marginBottom: 8 }}>PROJECT IDENTIFICATION</div>
                  <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '1.4rem', color: proj.accent }}>{proj.code}</div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color: 'rgba(232,232,240,0.35)', marginTop: 6 }}>CLEARANCE: {proj.clearance}</div>
                </motion.div>
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── StageCard ─────────────────────────────────────────────────────────────────
function StageCard({
  proj, distance, offset, onClick, isActive,
}: {
  proj: typeof PROJECTS[0];
  distance: number;
  offset: number;
  onClick: () => void;
  isActive: boolean;
}) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotX = useSpring(mouseY, { stiffness: 200, damping: 28 });
  const rotY = useSpring(mouseX, { stiffness: 200, damping: 28 });
  const [mx, setMx] = useState(50);
  const [my, setMy] = useState(50);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top)  / rect.height;
    mouseX.set((nx - 0.5) *  16);
    mouseY.set((ny - 0.5) * -12);
    setMx(nx * 100); setMy(ny * 100);
  }, [isActive, mouseX, mouseY]);

  const onLeave = useCallback(() => {
    mouseX.set(0); mouseY.set(0); setMx(50); setMy(50);
  }, [mouseX, mouseY]);

  const absD       = Math.abs(distance);
  const translateX = distance * offset;
  const scale      = absD === 0 ? 1    : 0.72;
  const opacity    = absD === 0 ? 1    : absD === 1 ? 0.45 : 0;
  const rotateY    = distance * -22;
  const zIndex     = absD === 0 ? 10   : 5;

  if (absD > 1) return null;

  // FIX #2: merge radial glow + linear gradient into one `background` value
  // so the linear-gradient base is never overridden by a separate backgroundImage.
  const cardBackground = isActive
    ? `radial-gradient(circle at ${mx}% ${my}%, ${proj.accent}08 0%, transparent 55%),
       linear-gradient(135deg, #07070F 0%, #0d0d1e 60%, #090912 100%)`
    : '#05050D';

  return (
    <motion.div
      animate={{ x: translateX, scale, opacity, rotateY, z: absD === 0 ? 0 : -150 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      onClick={onClick}
      style={{
        position: 'absolute',
        width: 'min(480px, 85vw)',
        zIndex,
        cursor: isActive ? 'default' : 'pointer',
        transformStyle: 'preserve-3d',
      }}
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: isActive ? rotX : 0, rotateY: isActive ? rotY : 0, transformStyle: 'preserve-3d' }}
      >
        <div style={{
          background: cardBackground,
          border: `1px solid ${isActive ? proj.accent + '40' : 'rgba(255,255,255,0.06)'}`,
          borderRadius: 10,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: isActive
            ? `0 30px 80px rgba(0,0,0,0.6), 0 0 60px ${proj.accent}15, 0 0 0 1px ${proj.accent}18`
            : '0 8px 30px rgba(0,0,0,0.4)',
          transition: 'box-shadow 0.3s, border-color 0.3s',
        }}>

          {/* Top accent bar */}
          <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${proj.accent}, transparent)`, opacity: isActive ? 1 : 0.2 }} />

          {/* Scanline texture (active only) */}
          {isActive && (
            <div style={{
              position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
              background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,245,255,0.008) 2px, rgba(0,245,255,0.008) 4px)',
            }} />
          )}

          {/* Moving scan beam (active only) */}
          {isActive && (
            <motion.div
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
              style={{
                position: 'absolute', left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg, transparent, ${proj.accent}60, transparent)`,
                pointerEvents: 'none', zIndex: 2,
              }}
            />
          )}

          <div style={{ padding: 'clamp(20px,4vw,32px)', position: 'relative', zIndex: 3 }}>

            {/* Top row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: proj.accent, background: `${proj.accent}10`, border: `1px solid ${proj.accent}25`, padding: '2px 9px', borderRadius: 2, letterSpacing: '0.12em' }}>
                ● {proj.clearance}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.56rem', color: '#5A5A8A', letterSpacing: '0.12em' }}>{proj.code}</span>
            </div>

            {/* Watermark */}
            <div style={{
              position: 'absolute', top: 16, right: 24,
              fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '7rem',
              color: `${proj.accent}08`, lineHeight: 1, userSelect: 'none', pointerEvents: 'none',
            }}>{proj.id}</div>

            {/* Tag · date */}
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: `${proj.accent}90`, letterSpacing: '0.15em', marginBottom: 8 }}>
              {proj.tag} · {proj.date}
            </div>

            {/* Name */}
            <h3 style={{
              fontFamily: 'Rajdhani', fontWeight: 700,
              fontSize: isActive ? 'clamp(2.6rem,6vw,4rem)' : 'clamp(2rem,5vw,3rem)',
              lineHeight: 0.9, letterSpacing: '-0.02em',
              color: isActive ? '#E8E8F0' : 'rgba(232,232,240,0.5)',
              marginBottom: 8, transition: 'color 0.3s, font-size 0.3s',
            }}>{proj.name}</h3>

            {/* Subtitle */}
            <div style={{ fontFamily: 'Outfit', fontSize: '0.85rem', color: 'rgba(232,232,240,0.35)', marginBottom: isActive ? 18 : 0, fontStyle: 'italic' }}>
              {proj.subtitle}
            </div>

            {/* Active card: full content */}
            {isActive && (
              <>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: proj.accent, letterSpacing: '0.03em', paddingLeft: 12, borderLeft: `2px solid ${proj.accent}`, lineHeight: 1.6, marginBottom: 18 }}>
                  "{proj.logline}"
                </div>
                <p style={{ fontFamily: 'Outfit', fontSize: '0.88rem', color: 'rgba(232,232,240,0.5)', lineHeight: 1.75, marginBottom: 22 }}>
                  {proj.description}
                </p>

                {/* FIX #3: shared ThreatMeter replaces duplicated inline JSX */}
                <div style={{ marginBottom: 20 }}>
                  <ThreatMeter val={proj.threat} color={proj.accent} inView={true} triggerAnimate />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
                  {proj.stack.map((t, ti) => (
                    <motion.span
                      key={t}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + ti * 0.06 }}
                      style={{ fontFamily: 'JetBrains Mono', fontSize: '0.62rem', color: proj.accent, background: `${proj.accent}0C`, border: `1px solid ${proj.accent}22`, padding: '3px 10px', borderRadius: 3 }}
                    >
                      {t}
                    </motion.span>
                  ))}
                </div>
                <ProjectLinks proj={proj} size="sm" />
              </>
            )}

            {/* Ghost card hint */}
            {!isActive && (
              <div style={{ marginTop: 16, fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#5A5A8A', letterSpacing: '0.12em' }}>
                CLICK TO FOCUS →
              </div>
            )}
          </div>

          {/* Bottom accent bar */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${proj.accent}30, transparent)`, opacity: isActive ? 1 : 0.15 }} />
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Projects section ─────────────────────────────────────────────────────
export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView     = useInView(sectionRef, { once: true, margin: '-60px' });
  const [activeIdx, setActiveIdx] = useState(0);
  const [openIdx, setOpenIdx]     = useState<number | null>(null);
  const cardOffset                = useCardOffset();
  const touchStartX               = useRef<number | null>(null);

  const prev = useCallback(() => setActiveIdx(i => Math.max(0, i - 1)), []);
  const next = useCallback(() => setActiveIdx(i => Math.min(PROJECTS.length - 1, i + 1)), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (openIdx !== null) return;
      if (e.key === 'ArrowLeft')  prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next, openIdx]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) next(); else prev();
    }
    touchStartX.current = null;
  }, [prev, next]);

  const activeProj = PROJECTS[activeIdx];
  const openProj   = openIdx !== null ? PROJECTS[openIdx] : null;

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{ padding: 'clamp(4rem,10vw,8rem) clamp(1.5rem,8vw,8rem)', position: 'relative', zIndex: 2, overflow: 'hidden' }}
    >
      {/* Ambient spotlight */}
      <motion.div
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600,
          background: `radial-gradient(ellipse, ${activeProj.accent}12 0%, transparent 70%)`,
          borderRadius: '50%', pointerEvents: 'none', transition: 'background 0.6s',
        }}
      />

      <div className="max-w-6xl mx-auto" style={{ position: 'relative' }}>

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}
        >
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#00F5FF', letterSpacing: '0.2em', textTransform: 'uppercase' as const }}>02. Projects</span>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,rgba(0,245,255,0.3),transparent)' }} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.1 }}
          style={{ marginBottom: 56 }}
        >
          <h2 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(2.5rem,6vw,4.5rem)', lineHeight: 1, letterSpacing: '-0.02em' }}>
            CLASSIFIED <span style={{ color: '#00F5FF', textShadow: '0 0 30px rgba(0,245,255,0.4)' }}>OPERATIONS</span>
          </h2>
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: '0.68rem', color: '#5A5A8A', letterSpacing: '0.15em', marginTop: 10 }}>
            USE ARROWS OR KEYBOARD ← → TO NAVIGATE · SCROLL TO READ
          </p>
        </motion.div>

        {/* 3D Stage */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          style={{ perspective: '1200px', perspectiveOrigin: '50% 40%' }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div style={{
            position: 'absolute', bottom: '-10%', left: '50%', transform: 'translateX(-50%)',
            width: '80%', height: 2,
            background: `linear-gradient(90deg, transparent, ${activeProj.accent}25, transparent)`,
            filter: 'blur(4px)', transition: 'background 0.6s', pointerEvents: 'none',
          }} />

          <div style={{
            position: 'relative',
            height: 'clamp(560px, 75vh, 700px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}>
            {PROJECTS.map((proj, i) => (
              <StageCard
                key={proj.id}
                proj={proj}
                distance={i - activeIdx}
                offset={cardOffset}
                isActive={i === activeIdx}
                onClick={() => setActiveIdx(i)}
              />
            ))}
          </div>
        </motion.div>

        {/* Navigation row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.5 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, marginTop: 32 }}
        >
          <button
            onClick={prev}
            disabled={activeIdx === 0}
            style={{
              fontFamily: 'JetBrains Mono', fontSize: '0.7rem', letterSpacing: '0.1em',
              color: activeIdx === 0 ? 'rgba(232,232,240,0.15)' : activeProj.accent,
              background: 'transparent',
              border: `1px solid ${activeIdx === 0 ? 'rgba(255,255,255,0.06)' : activeProj.accent + '35'}`,
              borderRadius: 3, padding: '8px 20px', cursor: activeIdx === 0 ? 'not-allowed' : 'pointer', transition: 'all 0.25s',
            }}
            onMouseEnter={e => { if (activeIdx > 0) (e.currentTarget as HTMLButtonElement).style.background = `${activeProj.accent}10`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
          >
            ← PREV
          </button>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {PROJECTS.map((p, i) => (
              <button key={p.id} onClick={() => setActiveIdx(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <motion.div
                  animate={{
                    width:      i === activeIdx ? 24 : 6,
                    background: i === activeIdx ? p.accent : 'rgba(255,255,255,0.15)',
                    boxShadow:  i === activeIdx ? `0 0 10px ${p.accent}` : 'none',
                  }}
                  transition={{ duration: 0.3 }}
                  style={{ height: 6, borderRadius: 3 }}
                />
              </button>
            ))}
          </div>

          <button
            onClick={next}
            disabled={activeIdx === PROJECTS.length - 1}
            style={{
              fontFamily: 'JetBrains Mono', fontSize: '0.7rem', letterSpacing: '0.1em',
              color: activeIdx === PROJECTS.length - 1 ? 'rgba(232,232,240,0.15)' : activeProj.accent,
              background: 'transparent',
              border: `1px solid ${activeIdx === PROJECTS.length - 1 ? 'rgba(255,255,255,0.06)' : activeProj.accent + '35'}`,
              borderRadius: 3, padding: '8px 20px', cursor: activeIdx === PROJECTS.length - 1 ? 'not-allowed' : 'pointer', transition: 'all 0.25s',
            }}
            onMouseEnter={e => { if (activeIdx < PROJECTS.length - 1) (e.currentTarget as HTMLButtonElement).style.background = `${activeProj.accent}10`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
          >
            NEXT →
          </button>
        </motion.div>

        {/* Open full dossier CTA */}
        <motion.div
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.7 }}
          style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}
        >
          <button
            onClick={() => setOpenIdx(activeIdx)}
            style={{
              fontFamily: 'JetBrains Mono', fontSize: '0.68rem', letterSpacing: '0.15em',
              color: activeProj.accent, border: `1px solid ${activeProj.accent}40`,
              background: `${activeProj.accent}06`,
              padding: '10px 28px', borderRadius: 3, cursor: 'pointer', transition: 'all 0.25s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background  = `${activeProj.accent}15`;
              (e.currentTarget as HTMLButtonElement).style.boxShadow   = `0 0 24px ${activeProj.accent}20`;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background  = `${activeProj.accent}06`;
              (e.currentTarget as HTMLButtonElement).style.boxShadow   = 'none';
            }}
          >
            ⊞ OPEN FULL DOSSIER — {activeProj.name.toUpperCase()}
          </button>
        </motion.div>
      </div>

      {/* Dossier overlay */}
      <AnimatePresence>
        {openProj && <DossierOverlay proj={openProj} onClose={() => setOpenIdx(null)} />}
      </AnimatePresence>
    </section>
  );
}