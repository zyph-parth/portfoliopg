'use client';
import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  { id: 'lang',  label: 'Languages', color: '#00F5FF', angle: 270, skills: ['C++', 'Python', 'JavaScript', 'TypeScript'] },
  { id: 'ml',    label: 'ML / AI',   color: '#FF006E', angle: 330, skills: ['PyTorch', 'scikit-learn', 'NumPy', 'pandas', 'NCF', 'SVD', 'RAG', 'ChromaDB'] },
  { id: 'fe',    label: 'Frontend',  color: '#ADFF2F', angle: 30,  skills: ['React.js', 'Next.js', 'Tailwind', 'Redux', 'Framer Motion', 'D3.js'] },
  { id: 'be',    label: 'Backend',   color: '#A78BFA', angle: 90,  skills: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs', 'JWT', 'Appwrite'] },
  { id: 'db',    label: 'Databases', color: '#FFA500', angle: 150, skills: ['MongoDB', 'MySQL', 'PostgreSQL'] },
  { id: 'tools', label: 'Tools',     color: '#E8D5FF', angle: 210, skills: ['Git', 'Docker', 'Postman', 'VS Code', 'DSA', 'OOP', 'OS', 'DBMS'] },
];

type Node = {
  id: string; label: string; catId: string; color: string;
  x: number; y: number; baseX: number; baseY: number;
  size: number; isCat: boolean; phase: number;
};
type Packet = { catId: string; skillId: string; t: number; speed: number; color: string };
type Star   = { x: number; y: number; r: number; opacity: number; phase: number };

function buildNodes(W: number, H: number): Node[] {
  const cx = W / 2, cy = H / 2;
  const catR = Math.min(W, H) * 0.31;
  const nodes: Node[] = [];
  CATEGORIES.forEach(cat => {
    const rad = (cat.angle * Math.PI) / 180;
    const catX = cx + catR * Math.cos(rad);
    const catY = cy + catR * Math.sin(rad);
    nodes.push({ id: cat.id, label: cat.label, catId: cat.id, color: cat.color, x: catX, y: catY, baseX: catX, baseY: catY, size: 28, isCat: true, phase: Math.random() * Math.PI * 2 });
    const skillR = Math.min(W, H) * 0.11;
    cat.skills.forEach((skill, si) => {
      const sa = (si / cat.skills.length) * Math.PI * 2;
      nodes.push({ id: `${cat.id}-${si}`, label: skill, catId: cat.id, color: cat.color, x: catX + skillR * Math.cos(sa), y: catY + skillR * Math.sin(sa), baseX: catX + skillR * Math.cos(sa), baseY: catY + skillR * Math.sin(sa), size: 16, isCat: false, phase: Math.random() * Math.PI * 2 });
    });
  });
  return nodes;
}

function buildStars(W: number, H: number): Star[] {
  return Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, opacity: Math.random() * 0.35 + 0.05, phase: Math.random() * Math.PI * 2 }));
}

function buildPackets(nodes: Node[]): Packet[] {
  return nodes.filter(n => !n.isCat && Math.random() > 0.3).map(n => ({
    catId: n.catId, skillId: n.id, t: Math.random(), speed: 0.004 + Math.random() * 0.005, color: n.color,
  }));
}

function drawHex(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    i === 0 ? ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)) : ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  ctx.closePath();
}

function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
  ctx.closePath();
}

export default function Skills() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const inView     = useInView(sectionRef, { once: true, margin: '-100px' });
  const [active,  setActive]  = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null);

  const nodesRef   = useRef<Node[]>([]);
  const packetsRef = useRef<Packet[]>([]);
  const starsRef   = useRef<Star[]>([]);
  const rafRef     = useRef<number>(0);
  const activeRef  = useRef<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  activeRef.current  = active;
  hoveredRef.current = hovered;

  const init = useCallback(() => {
    const c = canvasRef.current; if (!c) return;
    const p = c.parentElement!;
    c.width  = p.clientWidth;
    c.height = Math.min(p.clientWidth * 0.68, 540);
    const nodes = buildNodes(c.width, c.height);
    nodesRef.current   = nodes;
    packetsRef.current = buildPackets(nodes);
    starsRef.current   = buildStars(c.width, c.height);
  }, []);

  useEffect(() => { init(); window.addEventListener('resize', init); return () => window.removeEventListener('resize', init); }, [init]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas || !inView) return;
    const ctx = canvas.getContext('2d')!;
    let startT = 0;

    const draw = (ts: number) => {
      if (!startT) startT = ts;
      const t   = (ts - startT) * 0.001;
      const act = activeRef.current;
      const hov = hoveredRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const nodes   = nodesRef.current;
      const packets = packetsRef.current;
      const stars   = starsRef.current;
      if (!nodes.length) { rafRef.current = requestAnimationFrame(draw); return; }

      // ── 1. Starfield
      stars.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${s.opacity * (0.5 + 0.5 * Math.sin(t * 0.7 + s.phase))})`;
        ctx.fill();
      });

      // Animate positions
      nodes.forEach(n => {
        n.x = n.baseX + Math.sin(t * 0.4 + n.phase) * (n.isCat ? 3 : 6);
        n.y = n.baseY + Math.cos(t * 0.3 + n.phase) * (n.isCat ? 3 : 6);
      });

      const cats   = nodes.filter(n => n.isCat);
      const skills = nodes.filter(n => !n.isCat);

      // ── 2. Orbit rings
      cats.forEach(cat => {
        const on = !act || act === cat.catId;
        ctx.beginPath(); ctx.arc(cat.x, cat.y, canvas.width * 0.11, 0, Math.PI * 2);
        ctx.strokeStyle = on ? `${cat.color}15` : 'rgba(255,255,255,0.015)';
        ctx.lineWidth = 1; ctx.setLineDash([2, 8]); ctx.stroke(); ctx.setLineDash([]);
      });

      // ── 3. Cat-to-cat web
      cats.forEach((a, i) => cats.slice(i + 1).forEach(b => {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 0.5; ctx.stroke();
      }));

      // ── 4. Gradient skill lines
      skills.forEach(s => {
        const cat = cats.find(c => c.catId === s.catId)!; if (!cat) return;
        const on  = !act || act === s.catId;
        const gr  = ctx.createLinearGradient(s.x, s.y, cat.x, cat.y);
        gr.addColorStop(0, on ? `${s.color}15` : 'rgba(255,255,255,0.01)');
        gr.addColorStop(1, on ? `${s.color}35` : 'rgba(255,255,255,0.01)');
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(cat.x, cat.y);
        ctx.strokeStyle = gr; ctx.lineWidth = on ? 0.8 : 0.3; ctx.stroke();
      });

      // ── 5. Data packets
      packets.forEach(pkt => {
        const on = !act || act === pkt.catId; if (!on) return;
        const sn = nodes.find(n => n.id === pkt.skillId);
        const cn = cats.find(c => c.catId === pkt.catId);
        if (!sn || !cn) return;
        pkt.t += pkt.speed; if (pkt.t > 1) pkt.t = 0;
        const px = sn.x + (cn.x - sn.x) * pkt.t;
        const py = sn.y + (cn.y - sn.y) * pkt.t;
        const alpha = Math.sin(pkt.t * Math.PI);
        const hex   = Math.round(alpha * 220).toString(16).padStart(2, '0');
        const g = ctx.createRadialGradient(px, py, 0, px, py, 7);
        g.addColorStop(0, `${pkt.color}${hex}`); g.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`; ctx.fill();
      });

      // ── 6. Active expansion rings
      if (act) {
        const ac = cats.find(c => c.catId === act);
        if (ac) {
          for (let ri = 0; ri < 3; ri++) {
            const phase = ((t * 0.45) + ri / 3) % 1;
            const rr    = phase * canvas.width * 0.22;
            const alpha = (1 - phase) * 0.22;
            const hexA  = Math.round(alpha * 255).toString(16).padStart(2, '0');
            ctx.beginPath(); ctx.arc(ac.x, ac.y, rr, 0, Math.PI * 2);
            ctx.strokeStyle = `${ac.color}${hexA}`; ctx.lineWidth = 1.5; ctx.stroke();
          }
        }
      }

      // ── 7. Nodes
      nodes.forEach(n => {
        const on = !act || act === n.catId;
        const isHov = hov === n.id;
        const isAct = act === n.catId && n.isCat;

        // Glow halo — fixed pixel radii, not multiplied by node size
        if (on) {
          const gr = n.isCat ? (isAct || isHov ? 70 : 50) : (isHov ? 36 : 22);
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, gr);
          g.addColorStop(0, n.color + (n.isCat ? (isAct ? '40' : '28') : '20')); g.addColorStop(1, 'transparent');
          ctx.beginPath(); ctx.arc(n.x, n.y, gr, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        }

        if (n.isCat) {
          const hr = n.size * (isHov || isAct ? 1.22 : 1);
          // Outer hex
          drawHex(ctx, n.x, n.y, hr);
          ctx.fillStyle  = on ? `${n.color}18` : 'rgba(255,255,255,0.02)'; ctx.fill();
          ctx.strokeStyle= on ? (isHov||isAct ? n.color : `${n.color}85`) : 'rgba(255,255,255,0.05)';
          ctx.lineWidth  = isHov || isAct ? 2 : 1.2; ctx.stroke();
          // Inner hex
          drawHex(ctx, n.x, n.y, hr * 0.58);
          ctx.fillStyle = on ? `${n.color}22` : 'rgba(255,255,255,0.02)'; ctx.fill();
          // Label
          ctx.font = `700 ${n.size * 0.36}px 'JetBrains Mono',monospace`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = on ? (isHov || isAct ? '#fff' : n.color) : 'rgba(255,255,255,0.07)';
          ctx.fillText(n.label.toUpperCase(), n.x, n.y);
          // Skill count below hex
          if (on) {
            const cat = CATEGORIES.find(c => c.id === n.catId);
            if (cat) {
              ctx.font = `500 8px 'JetBrains Mono',monospace`;
              ctx.fillStyle = `${n.color}70`;
              ctx.fillText(`${cat.skills.length}`, n.x, n.y + hr + 12);
            }
          }
        } else {
          // Skill: diamond
          const dr = n.size * 0.44 * (isHov ? 1.4 : 1);
          drawDiamond(ctx, n.x, n.y, dr);
          ctx.fillStyle  = on ? (isHov ? `${n.color}38` : `${n.color}15`) : 'rgba(255,255,255,0.02)'; ctx.fill();
          ctx.strokeStyle= on ? (isHov ? n.color : `${n.color}55`) : 'rgba(255,255,255,0.04)';
          ctx.lineWidth  = isHov ? 1.2 : 0.7; ctx.stroke();
          if (on && isHov) {
            ctx.font = `400 9px 'JetBrains Mono',monospace`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            ctx.fillStyle = 'rgba(232,232,240,0.95)';
            ctx.fillText(n.label, n.x, n.y + dr + 5);
          }
        }
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [inView]);

  const getNode = useCallback((e: React.MouseEvent<HTMLCanvasElement>): { hit: Node | null; rectMx: number; rectMy: number } => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (c.width / rect.width);
    const my = (e.clientY - rect.top)  * (c.height / rect.height);
    let hit: Node | null = null;
    nodesRef.current.forEach(n => { if (Math.hypot(n.x - mx, n.y - my) < n.size * 1.8) hit = n; });
    return { hit, rectMx: e.clientX - rect.left, rectMy: e.clientY - rect.top };
  }, []);

  const onMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const { hit, rectMx, rectMy } = getNode(e);
    setHovered(hit ? hit.id : null);
    setTooltip(hit && !hit.isCat ? { label: hit.label, x: rectMx, y: rectMy } : null);
  }, [getNode]);

  const onClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const { hit } = getNode(e);
    if (hit?.isCat) setActive(a => a === hit.catId ? null : hit.catId);
    else if (!hit) setActive(null);
  }, [getNode]);

  const activeCat = CATEGORIES.find(c => c.id === active);
  const totalSkills = CATEGORIES.reduce((s, c) => s + c.skills.length, 0);

  return (
    <section id="skills" ref={sectionRef} style={{ padding: 'clamp(4rem,10vw,8rem) clamp(1.5rem,8vw,8rem)', position: 'relative', zIndex: 2, overflow: 'hidden' }}>

      {/* Ambient blobs — matches About/Projects */}
      <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(255,0,110,0.04) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(0,245,255,0.035) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translateX(-50%)', width: 400, height: 400, background: 'radial-gradient(circle, rgba(167,139,250,0.025) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div className="max-w-6xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.75rem', color: '#00F5FF', letterSpacing: '0.2em', textTransform: 'uppercase' as const }}>03. Skills</span>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,rgba(0,245,255,0.3),transparent)' }} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.1 }} style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 'clamp(2.2rem,5vw,3.5rem)', lineHeight: 1.05, letterSpacing: '-0.01em' }}>
            THE <span style={{ color: '#FF006E', textShadow: '0 0 30px rgba(255,0,110,0.4)' }}>SKILL</span> GALAXY
          </h2>
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: '0.68rem', color: '#5A5A8A', letterSpacing: '0.15em', marginTop: 8 }}>
            CLICK CLUSTER TO ISOLATE · DATA PACKETS STREAM LIVE · HOVER NODES TO IDENTIFY
          </p>
        </motion.div>

        {/* Canvas container */}
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.8, delay: 0.2 }}
          style={{ position: 'relative', background: 'rgba(13,13,26,0.7)', border: '1px solid rgba(0,245,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>

          {/* Scanlines */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 8, background: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,245,255,0.005) 3px,rgba(0,245,255,0.005) 4px)' }} />

          {/* Corner brackets */}
          {[{ top: 10, left: 10 }, { top: 10, right: 10 }, { bottom: 10, left: 10 }, { bottom: 10, right: 10 }].map((p, i) => (
            <div key={i} style={{ position: 'absolute', width: 16, height: 16, ...p,
              borderTop:    i < 2  ? '1px solid rgba(0,245,255,0.35)' : undefined,
              borderBottom: i >= 2 ? '1px solid rgba(0,245,255,0.35)' : undefined,
              borderLeft:   (i === 0 || i === 2) ? '1px solid rgba(0,245,255,0.35)' : undefined,
              borderRight:  (i === 1 || i === 3) ? '1px solid rgba(0,245,255,0.35)' : undefined,
            }} />
          ))}

          {/* Live status bar */}
          <div style={{ position: 'absolute', top: 13, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 10, zIndex: 5, pointerEvents: 'none' }}>
            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.4, repeat: Infinity }}
              style={{ width: 5, height: 5, borderRadius: '50%', background: '#ADFF2F', boxShadow: '0 0 6px #ADFF2F' }} />
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.54rem', color: 'rgba(0,245,255,0.35)', letterSpacing: '0.14em' }}>
              {active ? `CLUSTER: ${activeCat?.label.toUpperCase()} · ${activeCat?.skills.length} NODES ACTIVE` : `ALL SYSTEMS NOMINAL · 6 CLUSTERS · ${totalSkills} NODES`}
            </span>
          </div>

          <canvas ref={canvasRef} onMouseMove={onMove} onMouseLeave={() => { setHovered(null); setTooltip(null); }} onClick={onClick}
            style={{ display: 'block', width: '100%', cursor: hovered ? 'pointer' : 'crosshair' }} />

          {/* Skill tooltip */}
          <AnimatePresence>
            {tooltip && (
              <motion.div initial={{ opacity: 0, scale: 0.8, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.1 }}
                style={{ position: 'absolute', left: tooltip.x + 16, top: tooltip.y - 20, background: 'rgba(4,4,14,0.98)', border: '1px solid rgba(0,245,255,0.4)', borderRadius: 3, padding: '5px 12px', fontFamily: 'JetBrains Mono', fontSize: '0.7rem', color: '#00F5FF', pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 10, boxShadow: '0 4px 20px rgba(0,245,255,0.2)' }}>
                {tooltip.label}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Legend pills */}
        <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.5 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20, justifyContent: 'center' }}>
          {CATEGORIES.map(cat => (
            <motion.button key={cat.id} onClick={() => setActive(a => a === cat.id ? null : cat.id)}
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }}
              style={{
                fontFamily: 'JetBrains Mono', fontSize: '0.62rem', letterSpacing: '0.1em',
                padding: '6px 14px', borderRadius: 3, cursor: 'pointer',
                border: `1px solid ${active === cat.id ? cat.color : cat.color + '28'}`,
                background: active === cat.id ? `${cat.color}12` : 'transparent',
                color: active === cat.id ? cat.color : 'rgba(232,232,240,0.35)',
                transition: 'color 0.2s, background 0.2s, border-color 0.2s',
                display: 'flex', alignItems: 'center', gap: 7,
                boxShadow: active === cat.id ? `0 0 16px ${cat.color}20` : 'none',
              }}>
              <span style={{ width: 6, height: 6, borderRadius: 1, background: cat.color, display: 'inline-block', boxShadow: `0 0 6px ${cat.color}` }} />
              {cat.label.toUpperCase()}
              <span style={{ fontSize: '0.52rem', color: active === cat.id ? `${cat.color}80` : '#5A5A8A' }}>{cat.skills.length}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* Active category detail panel */}
        <AnimatePresence mode="wait">
          {activeCat && (
            <motion.div key={activeCat.id}
              initial={{ opacity: 0, y: 16, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{
                marginTop: 16,
                background: 'rgba(13,13,26,0.9)',
                border: `1px solid ${activeCat.color}20`,
                borderTop: `2px solid ${activeCat.color}`,
                borderRadius: '0 0 4px 4px',
                padding: '20px 24px',
                position: 'relative', overflow: 'hidden',
                backdropFilter: 'blur(8px)',
              }}>
                {/* BG ghost number */}
                <div style={{ position: 'absolute', right: -8, top: -20, fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '7rem', color: `${activeCat.color}04`, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>
                  {activeCat.skills.length}
                </div>

                {/* Panel header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                      style={{ width: 8, height: 8, borderRadius: 2, background: activeCat.color, boxShadow: `0 0 10px ${activeCat.color}` }} />
                    <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '1.3rem', color: activeCat.color, letterSpacing: '0.05em', textShadow: `0 0 20px ${activeCat.color}50` }}>
                      {activeCat.label.toUpperCase()}
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: '#5A5A8A', letterSpacing: '0.1em' }}>
                      {activeCat.skills.length} SKILLS
                    </span>
                  </div>
                  <button onClick={() => setActive(null)}
                    style={{ fontFamily: 'JetBrains Mono', fontSize: '0.58rem', color: 'rgba(232,232,240,0.3)', background: 'none', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 2, padding: '3px 10px', cursor: 'pointer', letterSpacing: '0.1em', transition: 'all 0.2s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#FF006E'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,0,110,0.3)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(232,232,240,0.3)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                    ✕ DESELECT
                  </button>
                </div>

                {/* Skill badges with stagger */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {activeCat.skills.map((skill, i) => (
                    <motion.span key={skill}
                      initial={{ opacity: 0, scale: 0.7, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: i * 0.055, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                      style={{
                        fontFamily: 'JetBrains Mono', fontSize: '0.68rem', letterSpacing: '0.06em',
                        color: activeCat.color, background: `${activeCat.color}0C`,
                        border: `1px solid ${activeCat.color}25`,
                        padding: '4px 12px', borderRadius: 2,
                        display: 'inline-flex', alignItems: 'center', gap: 7,
                        boxShadow: `0 2px 8px ${activeCat.color}08`,
                      }}>
                      <span style={{ width: 4, height: 4, background: activeCat.color, borderRadius: 1, display: 'inline-block', boxShadow: `0 0 5px ${activeCat.color}` }} />
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
