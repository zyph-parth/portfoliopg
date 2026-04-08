'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';

// ── DATA ────────────────────────────────────────────────────────────────
const IDENTITY_DATA = [
  { key: '"name"',       val: '"Parth Gupta"',         kc: '#A78BFA', vc: '#ADFF2F' },
  { key: '"age"',        val: '19',                     kc: '#A78BFA', vc: '#FFA500' },
  { key: '"city"',       val: '"New Delhi 🇮🇳"',        kc: '#A78BFA', vc: '#ADFF2F' },
  { key: '"university"', val: '"NSUT · CSE (AI)"',      kc: '#A78BFA', vc: '#00F5FF' },
  { key: '"cgpa"',       val: '8.36',                   kc: '#A78BFA', vc: '#00F5FF' },
  { key: '"status"',     val: '"Open to Internships"',  kc: '#A78BFA', vc: '#FF006E' },
  { key: '"sports"',     val: '"Football · F1 "',  kc: '#A78BFA', vc: '#ADFF2F' },
  { key: '"focus"',      val: '"ML · Full-Stack · DSA"',kc: '#A78BFA', vc: '#A78BFA' },
];

const CAPS = [
  { label: 'Problem Solving', val: 92, color: '#FFA500' },
  { label: 'Data Structures', val: 90, color: '#ADFF2F' },
  { label: 'Machine Learning', val: 88, color: '#FF006E' },
  { label: 'Full-Stack Dev',   val: 84, color: '#00F5FF' },
  { label: 'System Design',    val: 76, color: '#A78BFA' },
];

const EDU = [
  { degree: 'B.Tech CSE (AI)', inst: 'NSUT, Delhi',             score: '8.36 CGPA', year: '2024–2028', color: '#00F5FF' },
  { degree: 'Class XII',       inst: 'Mahavir Sr. Model School', score: '95.4%',     year: '2023',      color: '#FF006E' },
  { degree: 'Class X',         inst: 'Mahavir Sr. Model School', score: '98.0%',     year: '2021',      color: '#ADFF2F' },
];

const VITALS = [
  { val: 'AIR 7549', label: 'JEE Advanced',     color: '#FF006E', icon: '▲' },
  { val: '99.5%',    label: 'JEE Main %ile',     color: '#ADFF2F', icon: '●' },
  { val: 'Top 100',  label: 'Delhi AI Grind',    color: '#00F5FF', icon: '◆' },
  { val: '400+',     label: 'LeetCode',          color: '#A78BFA', icon: '◈' },
];

const TABS = ['CAPABILITIES', 'EDUCATION', 'VITALS'] as const;
type Tab = typeof TABS[number];

// ── TYPING WORD ─────────────────────────────────────────────────────────
const WORDS = ['CS Undergrad', 'ML Engineer', 'Full-Stack Dev', 'DSA Grinder', 'AI Builder'];
function TypingWord() {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [del, setDel] = useState(false);
  useEffect(() => {
    const cur = WORDS[idx];
    const t = setTimeout(() => {
      if (!del) {
        setText(cur.slice(0, text.length + 1));
        if (text.length + 1 === cur.length) setTimeout(() => setDel(true), 1600);
      } else {
        setText(cur.slice(0, text.length - 1));
        if (text.length - 1 === 0) { setDel(false); setIdx(i => (i + 1) % WORDS.length); }
      }
    }, del ? 35 : 75);
    return () => clearTimeout(t);
  }, [text, del, idx]);
  return (
    <>
      <span style={{ color: '#00F5FF', textShadow: '0 0 20px rgba(0,245,255,0.5)' }}>{text}</span>
      <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }} style={{ color: '#00F5FF' }}>_</motion.span>
    </>
  );
}

// ── 3D HOLOGRAPHIC IDENTITY CARD ─────────────────────────────────────────
function HoloIdentityCard({ inView }: { inView: boolean }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), { stiffness: 200, damping: 30 });
  const rotY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-22, 22]), { stiffness: 200, damping: 30 });
  const [mx, setMx] = useState(50);
  const [my, setMy] = useState(50);
  const [visible, setVisible] = useState<number[]>([]);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5); mouseY.set(ny - 0.5);
    setMx(nx * 100); setMy(ny * 100);
  }, [mouseX, mouseY]);

  const onLeave = useCallback(() => {
    mouseX.set(0); mouseY.set(0); setMx(50); setMy(50);
  }, [mouseX, mouseY]);

  useEffect(() => {
    if (!inView) return;
    IDENTITY_DATA.forEach((_, i) => {
      setTimeout(() => setVisible(v => [...v, i]), 500 + i * 130);
    });
  }, [inView]);

  return (
    <div style={{ perspective: '1400px', width: '100%' }}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', width: '100%', position: 'relative' }}
        initial={{ opacity: 0, y: 80, rotateX: -20 }}
        animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
        transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
      >
        {/* Deep glow shadow */}
        <div style={{
          position: 'absolute', inset: 0,
          transform: 'translateZ(-60px) scale(0.94)',
          borderRadius: 14,
          boxShadow: '0 50px 140px rgba(0,245,255,0.18), 0 0 0 1px rgba(0,245,255,0.08)',
          pointerEvents: 'none',
        }} />

        {/* Back depth layer */}
        <div style={{
          position: 'absolute', inset: -1,
          transform: 'translateZ(-24px)',
          borderRadius: 13,
          background: 'rgba(0,245,255,0.03)',
          border: '1px solid rgba(0,245,255,0.1)',
          pointerEvents: 'none',
        }} />

        {/* Main card face */}
        <div style={{
          background: 'linear-gradient(135deg, #070715 0%, #0d0d1e 50%, #090918 100%)',
          border: '1px solid rgba(0,245,255,0.2)',
          borderRadius: 12,
          padding: 'clamp(24px,4vw,40px)',
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `radial-gradient(circle at ${mx}% ${my}%, rgba(0,245,255,0.07) 0%, transparent 55%)`,
        }}>
          {/* Scanlines */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 12,
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,245,255,0.012) 2px, rgba(0,245,255,0.012) 4px)',
          }} />

          {/* Animated border gradient */}
          <motion.div
            animate={{ opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute', inset: 0, borderRadius: 12, pointerEvents: 'none',
              background: 'linear-gradient(90deg, rgba(0,245,255,0) 0%, rgba(0,245,255,0.12) 50%, rgba(0,245,255,0) 100%)',
              backgroundSize: '200% 100%',
            }}
          />

          {/* Corner brackets */}
          {[
            { top: 10, left: 10, borderTop: '1.5px solid rgba(0,245,255,0.6)', borderLeft: '1.5px solid rgba(0,245,255,0.6)' },
            { top: 10, right: 10, borderTop: '1.5px solid rgba(0,245,255,0.6)', borderRight: '1.5px solid rgba(0,245,255,0.6)' },
            { bottom: 10, left: 10, borderBottom: '1.5px solid rgba(0,245,255,0.6)', borderLeft: '1.5px solid rgba(0,245,255,0.6)' },
            { bottom: 10, right: 10, borderBottom: '1.5px solid rgba(0,245,255,0.6)', borderRight: '1.5px solid rgba(0,245,255,0.6)' },
          ].map((s, i) => (
            <div key={i} style={{ position: 'absolute', width: 18, height: 18, ...s }} />
          ))}

          {/* Ghost BG monogram */}
          <div style={{
            position: 'absolute', bottom: -20, right: -10,
            fontFamily: 'Rajdhani, sans-serif', fontWeight: 700,
            fontSize: 'clamp(5rem,13vw,10rem)',
            color: 'rgba(0,245,255,0.025)', lineHeight: 1,
            userSelect: 'none', pointerEvents: 'none', letterSpacing: '-0.04em',
          }}>PG</div>

          {/* Header row */}
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.2em' }}>IDENTITY.JSON</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                style={{ width: 6, height: 6, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 8px #ADFF2F' }} />
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#ADFF2F', letterSpacing: '0.12em' }}>PARSED</span>
            </div>
          </div>

          {/* Role typewriter */}
          <div style={{ marginBottom: 22, fontFamily: 'Outfit', fontSize: '1rem', color: 'rgba(232,232,240,0.5)' }}>
            <TypingWord />
          </div>

          {/* JSON rows */}
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 'clamp(0.62rem,1.4vw,0.73rem)', lineHeight: 2.1 }}>
            <div style={{ color: '#5A5A8A', marginBottom: 2 }}>{'{'}</div>
            {IDENTITY_DATA.map((row, i) => (
              <AnimatePresence key={i}>
                {visible.includes(i) && (
                  <motion.div
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ display: 'flex', gap: 8, paddingLeft: 16, flexWrap: 'wrap' }}
                  >
                    <span style={{ color: row.kc }}>{row.key}:</span>
                    <span style={{ color: row.vc }}>{row.val}</span>
                    {i < IDENTITY_DATA.length - 1 && <span style={{ color: '#5A5A8A' }}>,</span>}
                  </motion.div>
                )}
              </AnimatePresence>
            ))}
            <div style={{ color: '#5A5A8A', marginTop: 2 }}>{'}'}</div>
          </div>
        </div>

        {/* Floating version badge — translateZ forward */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: -13, right: 24,
            transform: 'translateZ(44px)',
            background: 'rgba(0,245,255,0.08)',
            border: '1px solid rgba(0,245,255,0.45)',
            borderRadius: 4,
            padding: '4px 12px',
            fontFamily: 'JetBrains Mono', fontSize: '0.58rem',
            color: '#00F5FF', letterSpacing: '0.15em',
            backdropFilter: 'blur(8px)',
            pointerEvents: 'none',
            boxShadow: '0 4px 20px rgba(0,245,255,0.2)',
          }}>
          PARTH-SYS · v2.0.26
        </motion.div>

        {/* Floating status pill — translateZ forward */}
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          style={{
            position: 'absolute', bottom: -12, left: 24,
            transform: 'translateZ(52px)',
            background: 'rgba(173,255,47,0.07)',
            border: '1px solid rgba(173,255,47,0.4)',
            borderRadius: 4,
            padding: '5px 14px',
            fontFamily: 'JetBrains Mono', fontSize: '0.6rem',
            color: '#ADFF2F', letterSpacing: '0.1em',
            display: 'flex', alignItems: 'center', gap: 7,
            backdropFilter: 'blur(8px)',
            pointerEvents: 'none',
            boxShadow: '0 4px 20px rgba(173,255,47,0.15)',
          }}>
          <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.1, repeat: Infinity }}
            style={{ width: 5, height: 5, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 6px #ADFF2F' }} />
          AVAILABLE FOR INTERNSHIPS
        </motion.div>
      </motion.div>
    </div>
  );
}

// ── 3D-EXTRUDED CAPABILITY BAR ──────────────────────────────────────────
function Cap3DBar({ label, val, color, delay, show }: { label: string; val: number; color: string; delay: number; show: boolean }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color: 'rgba(232,232,240,0.55)', letterSpacing: '0.06em' }}>{label}</span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={show ? { opacity: 1 } : {}}
          transition={{ delay: delay + 0.8 }}
          style={{ fontFamily: 'JetBrains Mono', fontSize: '0.65rem', color, textShadow: `0 0 8px ${color}60` }}>
          {val}%
        </motion.span>
      </div>
      <div style={{ position: 'relative', height: 14 }}>
        {/* Track */}
        <div style={{ height: 7, background: 'rgba(255,255,255,0.04)', borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={show ? { width: `${val}%` } : {}}
            transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1], delay }}
            style={{ height: '100%', background: `linear-gradient(90deg, ${color}50, ${color})`, boxShadow: `0 0 12px ${color}60`, borderRadius: 4, position: 'relative', overflow: 'hidden' }}
          >
            {show && (
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: delay + 1, ease: 'linear' }}
                style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)', width: '40%' }}
              />
            )}
          </motion.div>
        </div>
        {/* 3D bottom extrusion face */}
        <motion.div
          initial={{ width: 0 }}
          animate={show ? { width: `${val}%` } : {}}
          transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1], delay }}
          style={{
            height: 5, position: 'absolute', top: 7, left: 0,
            background: `${color}22`, borderRadius: '0 0 4px 4px',
            transformOrigin: 'top', transform: 'rotateX(40deg) scaleY(0.8)',
          }}
        />
      </div>
    </div>
  );
}

// ── EDUCATION CARD ──────────────────────────────────────────────────────
function EduCard({ edu, index, show }: { edu: typeof EDU[0]; index: number; show: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -50, rotateY: -15 }}
      animate={show ? { opacity: 1, x: 0, rotateY: 0 } : {}}
      transition={{ delay: 0.1 + index * 0.18, duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ x: 10, scale: 1.02, transition: { duration: 0.2 } }}
      style={{
        background: `linear-gradient(135deg, ${edu.color}07 0%, rgba(13,13,26,0.95) 100%)`,
        border: `1px solid ${edu.color}18`,
        borderLeft: `3px solid ${edu.color}`,
        borderRadius: '0 8px 8px 0',
        padding: '16px 20px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 10, position: 'relative', overflow: 'hidden', cursor: 'default',
      }}>
      <div style={{
        position: 'absolute', top: -16, right: -16, width: 80, height: 80,
        background: `radial-gradient(circle, ${edu.color}10 0%, transparent 70%)`,
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div>
        <div style={{ fontFamily: 'Rajdhani', fontWeight: 600, fontSize: '1.05rem', color: '#E8E8F0', letterSpacing: '0.03em' }}>{edu.degree}</div>
        <div style={{ fontFamily: 'Outfit', fontSize: '0.75rem', color: 'rgba(232,232,240,0.4)', marginTop: 2 }}>{edu.inst}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '1.2rem', color: edu.color, textShadow: `0 0 12px ${edu.color}60` }}>{edu.score}</div>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.55rem', color: '#5A5A8A', marginTop: 2 }}>{edu.year}</div>
      </div>
    </motion.div>
  );
}

// ── VITAL STAT ──────────────────────────────────────────────────────────
function VitalStat({ vital, index, show }: { vital: typeof VITALS[0]; index: number; show: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, rotateX: -30 }}
      animate={show ? { opacity: 1, scale: 1, rotateX: 0 } : {}}
      transition={{ delay: 0.1 + index * 0.12, duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ scale: 1.07, y: -5, transition: { duration: 0.2 } }}
      style={{
        background: `${vital.color}09`,
        border: `1px solid ${vital.color}22`,
        borderRadius: 10,
        padding: '22px 16px',
        textAlign: 'center',
        position: 'relative', overflow: 'hidden', cursor: 'default',
      }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${vital.color}, transparent)` }} />
      <div style={{ position: 'absolute', bottom: -20, right: -10, width: 60, height: 60, background: `radial-gradient(circle, ${vital.color}15 0%, transparent 70%)`, borderRadius: '50%' }} />
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: '1.2rem', marginBottom: 8, color: vital.color, textShadow: `0 0 12px ${vital.color}80` }}>{vital.icon}</div>
      <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(1.3rem,2.5vw,1.7rem)', color: vital.color, lineHeight: 1, textShadow: `0 0 20px ${vital.color}50` }}>{vital.val}</div>
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: '0.55rem', color: '#5A5A8A', letterSpacing: '0.1em', marginTop: 7, textTransform: 'uppercase' as const }}>{vital.label}</div>
    </motion.div>
  );
}

// ── MAIN EXPORT ─────────────────────────────────────────────────────────
export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [activeTab, setActiveTab] = useState<Tab>('CAPABILITIES');

  return (
    <section id="about" ref={ref} style={{ padding: 'clamp(4rem,10vw,8rem) clamp(1.5rem,8vw,8rem)', position: 'relative', zIndex: 2, overflow: 'hidden' }}>

      {/* Ambient blobs */}
      <div style={{ position: 'absolute', top: '5%', left: '-15%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(0,245,255,0.04) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '5%', right: '-15%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(255,0,110,0.03) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 400, height: 400, background: 'radial-gradient(circle, rgba(167,139,250,0.025) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />

      <div className="max-w-6xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>

        {/* Section header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#00F5FF', letterSpacing: '0.2em', textTransform: 'uppercase' as const }}>01. About</span>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,rgba(0,245,255,0.3),transparent)' }} />
        </motion.div>

        {/* Headline */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.1 }} style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(2.5rem,6vw,4.5rem)', lineHeight: 1, letterSpacing: '-0.02em' }}>
            WHO IS <span style={{ color: '#00F5FF', textShadow: '0 0 30px rgba(0,245,255,0.4)' }}>PARTH</span> ?
          </h2>
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: '0.68rem', color: '#5A5A8A', letterSpacing: '0.15em', marginTop: 10 }}>
            HOVER CARD TO TILT · SELECT TAB TO EXPLORE
          </p>
        </motion.div>

        {/* Two-column grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48, alignItems: 'start' }}>

          {/* LEFT: 3D Holo Identity Card */}
          <HoloIdentityCard inView={inView} />

          {/* RIGHT: Tab-switched data panels */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8, delay: 0.3 }}>

            {/* Tab strip */}
            <div style={{
              display: 'flex', gap: 2, marginBottom: 24,
              background: 'rgba(255,255,255,0.025)', borderRadius: 8,
              padding: 3, border: '1px solid rgba(255,255,255,0.06)',
            }}>
              {TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  flex: 1,
                  fontFamily: 'JetBrains Mono', fontSize: '0.58rem', letterSpacing: '0.1em',
                  padding: '9px 4px', border: 'none', borderRadius: 6,
                  background: activeTab === tab ? 'rgba(0,245,255,0.12)' : 'transparent',
                  color: activeTab === tab ? '#00F5FF' : 'rgba(232,232,240,0.3)',
                  cursor: 'pointer', transition: 'all 0.25s',
                  boxShadow: activeTab === tab ? '0 0 16px rgba(0,245,255,0.15) inset' : 'none',
                  borderBottom: activeTab === tab ? '1px solid rgba(0,245,255,0.5)' : '1px solid transparent',
                }}>
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab content with 3D flip in/out */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20, rotateX: -12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -20, rotateX: 12 }}
                transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                style={{ perspective: '900px' }}
              >
                {activeTab === 'CAPABILITIES' && (
                  <div>
                    {CAPS.map((c, i) => (
                      <Cap3DBar key={c.label} {...c} delay={0.2 + i * 0.1} show={inView} />
                    ))}
                    <div style={{
                      marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.05)',
                      fontFamily: 'JetBrains Mono', fontSize: '0.6rem', color: '#5A5A8A', letterSpacing: '0.08em',
                    }}>
                      400+ LeetCode · Top 100 Delhi AI Grind · Always learning
                    </div>
                  </div>
                )}

                {activeTab === 'EDUCATION' && (
                  <div style={{ perspective: '900px' }}>
                    {EDU.map((e, i) => <EduCard key={i} edu={e} index={i} show={inView} />)}
                  </div>
                )}

                {activeTab === 'VITALS' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, perspective: '900px' }}>
                    {VITALS.map((v, i) => <VitalStat key={v.label} vital={v} index={i} show={inView} />)}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
