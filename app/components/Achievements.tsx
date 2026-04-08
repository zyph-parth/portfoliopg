'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';

/* ══════════════════════════════════════════════════════════════════════════
   NEURAL NETWORK ACHIEVEMENTS
   Achievements = output neurons. Skills = hidden layer nodes.
   Scroll-in → training sequence. Hover → activation pulse cascade.
   Click → detail telemetry panel.
   ══════════════════════════════════════════════════════════════════════════ */

const TRAIN_MS      = 3800;
const CHARS         = '▲◆◈●#$%&ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const MAX_LOSS_PTS  = 150; // FIX #8 — cap history

// ── roundRect polyfill ──────────────────────────────────────────────────────
// FIX #3 — ctx.roundRect is Chrome 99+ / FF 112+; use a safe wrapper
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const clampedR = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + clampedR, y);
    ctx.lineTo(x + w - clampedR, y);
    ctx.arcTo(x + w, y, x + w, y + clampedR, clampedR);
    ctx.lineTo(x + w, y + h - clampedR);
    ctx.arcTo(x + w, y + h, x + w - clampedR, y + h, clampedR);
    ctx.lineTo(x + clampedR, y + h);
    ctx.arcTo(x, y + h, x, y + h - clampedR, clampedR);
    ctx.lineTo(x, y + clampedR);
    ctx.arcTo(x, y, x + clampedR, y, clampedR);
    ctx.closePath();
  }
}

// ── Scramble hook ──────────────────────────────────────────────────────────
// FIX #5 — reset display to target when active becomes false
function useScramble(target: string, active: boolean, delay = 0) {
  const [display, setDisplay] = useState(() => target.replace(/./g, '?'));
  useEffect(() => {
    if (!active) {
      // Snap back to target so stale scrambled chars never linger
      setDisplay(target);
      return;
    }
    setDisplay(target.replace(/./g, '?'));
    let tid: ReturnType<typeof setTimeout>;
    let iid: ReturnType<typeof setInterval>;
    tid = setTimeout(() => {
      let f = 0; const total = 40;
      iid = setInterval(() => {
        f++;
        const s = Math.round((f / total) * target.length);
        setDisplay(
          target.slice(0, s) +
          Array.from({ length: target.length - s }, () =>
            CHARS[Math.floor(Math.random() * CHARS.length)],
          ).join(''),
        );
        if (f >= total) { clearInterval(iid); setDisplay(target); }
      }, 22);
    }, delay);
    return () => { clearTimeout(tid); clearInterval(iid); };
  }, [active, target, delay]);
  return display;
}

// ── Data ────────────────────────────────────────────────────────────────────
const ACH_DATA = [
  {
    id: 'ach-0', rank: '01', code: 'ACH-001',
    title: 'Delhi AI Grind', subtitle: '2025–26',
    stat: 'Top 100', statSub: '/ 1,200+ teams',
    detail: 'District-level AI competition. Ranked top 100 among 1,200+ teams across ML, CV, and NLP challenges.',
    color: '#00E5FF', tier: 'ELITE'     as const, progress: 92,
    skills: ['sk-ml', 'sk-cv', 'sk-ps'],
    fx: 0.13, fy: 0.24,
  },
  {
    id: 'ach-1', rank: '02', code: 'ACH-002',
    title: 'JEE Advanced', subtitle: '2024',
    stat: 'AIR 7549', statSub: '~180K candidates',
    detail: "Top 4.2% nationwide. One of India's hardest exams — Physics, Chemistry & Maths under extreme pressure.",
    color: '#FF2060', tier: 'LEGENDARY' as const, progress: 96,
    skills: ['sk-ps', 'sk-math', 'sk-core'],
    fx: 0.13, fy: 0.76,
  },
  {
    id: 'ach-2', rank: '03', code: 'ACH-003',
    title: 'JEE Main', subtitle: '2024',
    stat: '99.528%', statSub: 'Percentile · AIR 7671',
    detail: 'Top 0.5% of 1.2M candidates. Placed in the top echelon of national engineering aspirants.',
    color: '#AAFF00', tier: 'LEGENDARY' as const, progress: 99,
    skills: ['sk-math', 'sk-ps', 'sk-core'],
    fx: 0.87, fy: 0.24,
  },
  {
    id: 'ach-3', rank: '04', code: 'ACH-004',
    title: 'LeetCode', subtitle: 'DSA Grind',
    stat: '400+', statSub: 'Problems Solved',
    detail: 'Consistent solving across Easy, Medium and Hard — arrays, graphs, DP, and system design patterns.',
    color: '#A78BFA', tier: 'EXPERT'    as const, progress: 84,
    skills: ['sk-algo', 'sk-ps', 'sk-ml'],
    fx: 0.87, fy: 0.76,
  },
] as const;

const SKILL_DATA = [
  { id: 'sk-ml',   label: 'ML',              color: '#00E5FF', fx: 0.36, fy: 0.28, isCore: false },
  { id: 'sk-cv',   label: 'CV / NLP',        color: '#00E5FF', fx: 0.21, fy: 0.52, isCore: false },
  { id: 'sk-ps',   label: 'Problem Solving', color: '#FF2060', fx: 0.50, fy: 0.66, isCore: false },
  { id: 'sk-math', label: 'Math',            color: '#AAFF00', fx: 0.64, fy: 0.28, isCore: false },
  { id: 'sk-algo', label: 'Algorithms',      color: '#A78BFA', fx: 0.73, fy: 0.63, isCore: false },
  { id: 'sk-core', label: 'PARTH.EXE',       color: '#FFFFFF', fx: 0.50, fy: 0.44, isCore: true  },
] as const;

// FIX #12 — seed-based deterministic weights instead of Math.random() at module scope
function seededWeight(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return 0.72 + (x - Math.floor(x)) * 0.22;
}

const EDGE_DEFS = (() => {
  const out: Array<{ from: string; to: string; w: number }> = [];
  let seed = 0;
  ACH_DATA.forEach(a =>
    a.skills.forEach(sk =>
      out.push({ from: a.id, to: sk, w: seededWeight(seed++) }),
    ),
  );
  [
    ['sk-math', 'sk-algo', 0.65], ['sk-ps',   'sk-algo', 0.72],
    ['sk-ml',   'sk-cv',   0.78], ['sk-ml',   'sk-ps',   0.50],
    ['sk-core', 'sk-ml',   0.52], ['sk-core', 'sk-math', 0.57],
    ['sk-core', 'sk-algo', 0.55],
  ].forEach(([f, t, w]) => out.push({ from: f as string, to: t as string, w: w as number }));
  return out;
})();

// ── Types ───────────────────────────────────────────────────────────────────
interface SimNode {
  id: string; type: 'achievement' | 'skill' | 'core';
  x: number; y: number; vx: number; vy: number;
  tx: number; ty: number;
  r: number; color: string; label: string;
  activation: number; activationV: number;
}

interface Pulse { t: number; color: string; speed: number; }

interface SimEdge {
  fromId: string; toId: string; w: number; animW: number;
  fromColor: string; toColor: string;
  pulses: Pulse[];
}

interface SimState {
  nodes: Map<string, SimNode>;
  edges: SimEdge[];
  trainStart: number; trainDone: boolean;
  hoveredId: string | null; selectedId: string | null;
  W: number; H: number; // FIX #6 — store canvas dims for clamping
}

// ── Physics ─────────────────────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '').slice(0, 6);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function initSim(W: number, H: number): SimState {
  const nodes = new Map<string, SimNode>();
  const colorOf: Record<string, string> = {};

  ACH_DATA.forEach((a) => {
    colorOf[a.id] = a.color;
    nodes.set(a.id, {
      id: a.id, type: 'achievement',
      x: a.fx * W, y: a.fy * H, vx: 0, vy: 0,
      tx: a.fx * W, ty: a.fy * H,
      r: 38, color: a.color, label: a.title,
      activation: 0, activationV: 0,
    });
  });

  SKILL_DATA.forEach(s => {
    colorOf[s.id] = s.color;
    nodes.set(s.id, {
      id: s.id, type: s.isCore ? 'core' : 'skill',
      x: s.fx * W, y: s.fy * H, vx: 0, vy: 0,
      tx: s.fx * W, ty: s.fy * H,
      r: s.isCore ? 26 : 18, color: s.color, label: s.label,
      activation: s.isCore ? 0.5 : 0, activationV: 0,
    });
  });

  const edges: SimEdge[] = EDGE_DEFS.map(e => ({
    fromId: e.from, toId: e.to, w: e.w, animW: 0, pulses: [],
    fromColor: colorOf[e.from] ?? '#FFF',
    toColor:   colorOf[e.to]   ?? '#FFF',
  }));

  return {
    nodes, edges,
    trainStart: -1, trainDone: false,
    hoveredId: null, selectedId: null,
    W, H,
  };
}

function stepPhysics(sim: SimState) {
  const { nodes, edges } = sim;
  // FIX #14 — build array once; reuse for all loops
  const arr = Array.from(nodes.values());
  const REPULSE = 5800, ANCHOR = 0.055, EDGE_K = 0.007, DAMP = 0.87, MAXV = 6;
  const MARGIN  = 18; // FIX #6 — boundary padding

  arr.forEach(n => { n.vx *= DAMP; n.vy *= DAMP; });

  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i], b = arr[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy + 1;
      const d  = Math.sqrt(d2);
      const min = (a.r + b.r) * 2.8;
      if (d < min) {
        const f = REPULSE / d2;
        const fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx -= fx; a.vy -= fy; b.vx += fx; b.vy += fy;
      }
    }
  }

  arr.forEach(n => {
    n.vx += (n.tx - n.x) * ANCHOR;
    n.vy += (n.ty - n.y) * ANCHOR;
  });

  edges.forEach(e => {
    if (e.animW < 0.1) return;
    const a = nodes.get(e.fromId)!, b = nodes.get(e.toId)!;
    if (!a || !b) return;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
    const ideal   = (a.r + b.r) * 3.8;
    const stretch = (d - ideal) * EDGE_K * e.animW;
    a.vx += (dx / d) * stretch; a.vy += (dy / d) * stretch;
    b.vx -= (dx / d) * stretch; b.vy -= (dy / d) * stretch;
  });

  arr.forEach(n => {
    const spd = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
    if (spd > MAXV) { n.vx *= MAXV / spd; n.vy *= MAXV / spd; }
    n.x += n.vx; n.y += n.vy;

    // FIX #6 — clamp nodes inside canvas bounds
    const lo = n.r + MARGIN, hiX = sim.W - n.r - MARGIN, hiY = sim.H - n.r - MARGIN;
    if (n.x < lo)  { n.x = lo;  n.vx = Math.abs(n.vx) * 0.5; }
    if (n.x > hiX) { n.x = hiX; n.vx = -Math.abs(n.vx) * 0.5; }
    if (n.y < lo)  { n.y = lo;  n.vy = Math.abs(n.vy) * 0.5; }
    if (n.y > hiY) { n.y = hiY; n.vy = -Math.abs(n.vy) * 0.5; }
  });
}

function updateTraining(sim: SimState, now: number) {
  if (sim.trainStart < 0 || sim.trainDone) return;
  const t = Math.min((now - sim.trainStart) / TRAIN_MS, 1);
  sim.edges.forEach((e, i) => {
    const delay = (i / sim.edges.length) * 0.45;
    const et = Math.max(0, Math.min((t - delay) / 0.6, 1));
    e.animW = (1 - Math.pow(1 - et, 3)) * e.w;
  });
  if (t >= 1) sim.trainDone = true;
}

function updateActivations(sim: SimState, dt: number) {
  const now = performance.now();
  sim.edges.forEach(e => {
    e.pulses = e.pulses
      .map(p => ({ ...p, t: p.t + p.speed * dt }))
      .filter(p => p.t < 1.05);

    e.pulses.forEach(p => {
      if (p.t < 0.95) return;
      const dst = sim.nodes.get(e.toId);
      if (!dst) return;
      dst.activationV += 0.6;
      if (dst.type !== 'achievement') {
        sim.edges.forEach(e2 => {
          if (e2.fromId === dst.id && e2.animW > 0.25 && e2.pulses.length < 2)
            e2.pulses.push({ t: 0, color: dst.color, speed: 0.45 + Math.random() * 0.2 });
        });
      }
    });
  });

  sim.nodes.forEach(n => {
    n.activationV *= 0.91;
    n.activation   = Math.max(0, Math.min(1, n.activation + n.activationV * 0.045));
    if (n.activation < 0.01) n.activation = 0;
    if (n.type === 'core')
      n.activation = 0.42 + Math.sin(now * 0.0018) * 0.18;
  });
}

function fireHoverPulses(sim: SimState, nodeId: string) {
  const src = sim.nodes.get(nodeId);
  if (!src) return;
  src.activationV += 1.2;
  sim.edges.forEach(e => {
    if (e.fromId === nodeId && e.animW > 0.25 && e.pulses.length < 3)
      e.pulses.push({ t: 0, color: src.color, speed: 0.42 + Math.random() * 0.22 });
  });
}

// ── Canvas render ────────────────────────────────────────────────────────────
function renderNetwork(
  ctx: CanvasRenderingContext2D,
  sim: SimState,
  W: number, H: number,
  dpr: number,
  now: number,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#020208';
  ctx.fillRect(0, 0, W, H);

  // Dot grid
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  const gridSize = 44;
  for (let gx = 0; gx < W; gx += gridSize)
    for (let gy = 0; gy < H; gy += gridSize) {
      ctx.beginPath(); ctx.arc(gx, gy, 1, 0, Math.PI * 2); ctx.fill();
    }

  const { nodes, edges, hoveredId, selectedId } = sim;

  const isHighlighted = (id: string) => {
    const activeId = hoveredId ?? selectedId;
    if (!activeId) return true;
    if (id === activeId) return true;
    return edges.some(e =>
      (e.fromId === activeId && e.toId === id) ||
      (e.toId   === activeId && e.fromId === id),
    );
  };

  // ── Edges ──
  edges.forEach(e => {
    if (e.animW < 0.01) return;
    const a = nodes.get(e.fromId)!, b = nodes.get(e.toId)!;
    if (!a || !b) return;

    const hl    = isHighlighted(e.fromId) && isHighlighted(e.toId);
    const alpha = e.animW * (hl ? 0.55 : 0.10);
    const [r1, g1, b1] = hexToRgb(e.fromColor);
    const [r2, g2, b2] = hexToRgb(e.toColor);

    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    grad.addColorStop(0, `rgba(${r1},${g1},${b1},${alpha})`);
    grad.addColorStop(1, `rgba(${r2},${g2},${b2},${alpha})`);

    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = grad;
    ctx.lineWidth   = hl ? e.animW * 1.8 : e.animW * 0.8;
    ctx.stroke();

    // Weight label at midpoint
    if (hl && e.animW > 0.4) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      ctx.font      = `${9 * dpr}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(${r1},${g1},${b1},0.38)`;
      ctx.textAlign = 'center';
      ctx.fillText(`w=${e.animW.toFixed(2)}`, mx, my - 5);
    }

    // Pulses
    e.pulses.forEach(p => {
      if (p.t < 0 || p.t > 1) return;
      const px = a.x + (b.x - a.x) * p.t;
      const py = a.y + (b.y - a.y) * p.t;
      const [pr, pg, pb] = hexToRgb(p.color.slice(0, 7));
      const pAlpha = Math.sin(p.t * Math.PI) * 0.95;

      for (let ti = 1; ti <= 6; ti++) {
        const tBack  = Math.max(0, p.t - ti * 0.035);
        const tx2    = a.x + (b.x - a.x) * tBack;
        const ty2    = a.y + (b.y - a.y) * tBack;
        const tAlpha = pAlpha * (1 - ti / 7);
        ctx.beginPath(); ctx.arc(tx2, ty2, (3 - ti * 0.3) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${pr},${pg},${pb},${tAlpha})`;
        ctx.fill();
      }

      const pGrad = ctx.createRadialGradient(px, py, 0, px, py, 10 * dpr);
      pGrad.addColorStop(0, `rgba(${pr},${pg},${pb},${pAlpha})`);
      pGrad.addColorStop(1, `rgba(${pr},${pg},${pb},0)`);
      ctx.beginPath(); ctx.arc(px, py, 10 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = pGrad; ctx.fill();

      ctx.beginPath(); ctx.arc(px, py, 3.5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${pAlpha * 0.9})`; ctx.fill();
    });
  });

  // ── Nodes ──
  nodes.forEach(n => {
    const hl      = isHighlighted(n.id);
    const alpha   = hl ? 1 : 0.22;
    const [r, g, b] = hexToRgb(n.color.slice(0, 7));
    const act     = n.activation;
    const sel     = n.id === selectedId;
    const hov     = n.id === hoveredId;

    if (n.type === 'achievement') {
      const displayR = n.r + (hov || sel ? 5 : 0) + act * 6;
      const achDef   = ACH_DATA.find(a => a.id === n.id);

      if (achDef?.tier === 'LEGENDARY') {
        for (let ri = 1; ri <= 3; ri++) {
          const ringR = displayR + ri * 14 + Math.sin(now * 0.002 + ri) * 3;
          const ringA = (0.28 - ri * 0.07) * alpha * (0.6 + act * 0.4);
          ctx.beginPath(); ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r},${g},${b},${ringA})`;
          ctx.lineWidth = 1; ctx.stroke();
        }
      }

      const glow = ctx.createRadialGradient(n.x, n.y, displayR * 0.4, n.x, n.y, displayR * 3.2);
      glow.addColorStop(0, `rgba(${r},${g},${b},${0.28 * alpha * (0.5 + act * 0.5)})`);
      glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.beginPath(); ctx.arc(n.x, n.y, displayR * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = glow; ctx.fill();

      ctx.beginPath(); ctx.arc(n.x, n.y, displayR, 0, Math.PI * 2);
      ctx.fillStyle   = `rgba(${r},${g},${b},${0.10 * alpha + act * 0.12})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r},${g},${b},${0.85 * alpha})`;
      ctx.lineWidth   = sel ? 2.5 : 1.5; ctx.stroke();

      // FIX #7 — scan line speed: was now * 0.08 (~fast), now 0.025
      if (hov || sel) {
        const scanY = n.y - displayR + ((now * 0.025) % (displayR * 2));
        ctx.save();
        ctx.beginPath(); ctx.arc(n.x, n.y, displayR, 0, Math.PI * 2); ctx.clip();
        ctx.beginPath(); ctx.moveTo(n.x - displayR, scanY); ctx.lineTo(n.x + displayR, scanY);
        ctx.strokeStyle = `rgba(${r},${g},${b},0.35)`; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
      }

      // Corner brackets
      const bSize = 10;
      const bX    = n.x - displayR + 4;
      const bY    = n.y - displayR + 4;
      const bAlpha = hl ? 0.7 : 0.2;
      ([
        [bX, bY, 1, 1],
        [n.x + displayR - 4 - bSize, bY, -1, 1],
        [bX, n.y + displayR - 4 - bSize, 1, -1],
        [n.x + displayR - 4 - bSize, n.y + displayR - 4 - bSize, -1, -1],
      ] as [number,number,number,number][]).forEach(([cx, cy, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + bSize * sy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + bSize * sx, cy);
        ctx.strokeStyle = `rgba(${r},${g},${b},${bAlpha})`;
        ctx.lineWidth = 1.5; ctx.stroke();
      });

      // Rank label
      ctx.font      = `bold ${11 * dpr}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(${r},${g},${b},${0.45 * alpha})`;
      ctx.textAlign = 'center';
      ctx.fillText(achDef?.rank ?? '', n.x, n.y - displayR - 8);

      // Tier chip — FIX #3: use polyfill roundRect
      if (achDef) {
        const chipY    = n.y + displayR + 14;
        const chipText = achDef.tier;
        ctx.font = `${9 * dpr}px "JetBrains Mono", monospace`;
        const tw = ctx.measureText(chipText).width + 12;
        ctx.fillStyle   = `rgba(${r},${g},${b},0.12)`;
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.5 * alpha})`;
        ctx.lineWidth   = 0.8;
        ctx.beginPath();
        roundRect(ctx, n.x - tw / 2, chipY - 8, tw, 14, 3);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = `rgba(${r},${g},${b},${0.9 * alpha})`;
        ctx.textAlign = 'center';
        ctx.fillText(chipText, n.x, chipY + 2);
      }

    } else if (n.type === 'skill') {
      const displayR = n.r + act * 4;

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const hx = n.x + displayR * Math.cos(angle);
        const hy = n.y + displayR * Math.sin(angle);
        i === 0 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fillStyle   = `rgba(${r},${g},${b},${0.07 * alpha + act * 0.08})`;
      ctx.strokeStyle = `rgba(${r},${g},${b},${0.65 * alpha})`;
      ctx.lineWidth   = 1.2; ctx.fill(); ctx.stroke();

      if (act > 0.1 || hl) {
        const gw = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, displayR * 2.5);
        gw.addColorStop(0, `rgba(${r},${g},${b},${0.18 * alpha * (0.3 + act)})`);
        gw.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath(); ctx.arc(n.x, n.y, displayR * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = gw; ctx.fill();
      }

      ctx.font      = `${8.5 * dpr}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(${r},${g},${b},${0.7 * alpha})`;
      ctx.textAlign = 'center';
      n.label.split('\n').forEach((line, li) => {
        ctx.fillText(line, n.x, n.y + displayR + 13 + li * 11);
      });

    } else {
      // CORE node
      const pulse = 0.42 + Math.sin(now * 0.0018) * 0.18;
      for (let ri = 4; ri >= 1; ri--) {
        const ringR = n.r + ri * 12 + Math.sin(now * 0.0015 + ri) * 4;
        const ringA = (0.25 - ri * 0.05) * pulse;
        ctx.beginPath(); ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${ringA})`; ctx.lineWidth = 1; ctx.stroke();
      }

      const coreGlow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 3);
      coreGlow.addColorStop(0, `rgba(255,255,255,${0.18 * pulse})`);
      coreGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3, 0, Math.PI * 2);
      ctx.fillStyle = coreGlow; ctx.fill();

      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle   = `rgba(255,255,255,${0.06 * pulse})`;
      ctx.strokeStyle = `rgba(255,255,255,${0.85 * pulse})`;
      ctx.lineWidth   = 1.5; ctx.fill(); ctx.stroke();

      ctx.font      = `bold ${8.5 * dpr}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(255,255,255,${0.85 * pulse})`;
      ctx.textAlign = 'center';
      ctx.fillText('PARTH', n.x, n.y - 3);
      ctx.fillText('.EXE', n.x, n.y + 9);
    }
  });
}

// ── Loss Graph ──────────────────────────────────────────────────────────────
function LossGraph({ loss, epoch, visible }: { loss: number; epoch: number; visible: boolean }) {
  // FIX #8 — cap history at MAX_LOSS_PTS to avoid unbounded growth
  const history = useRef<number[]>([]);
  useEffect(() => {
    if (!visible) return;
    history.current.push(loss);
    if (history.current.length > MAX_LOSS_PTS)
      history.current = history.current.slice(-MAX_LOSS_PTS);
  }, [loss, visible]);

  if (!visible) return null;
  const pts = history.current;
  const W = 140, H = 60;
  const pathD = pts.map((v, i) => {
    const x = (i / Math.max(pts.length - 1, 1)) * W;
    const y = H - v * H;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div style={{
      position: 'absolute', bottom: 16, right: 16, zIndex: 10,
      background: 'rgba(2,2,8,0.88)', border: '1px solid rgba(0,229,255,0.22)',
      borderRadius: 6, padding: '10px 12px', pointerEvents: 'none',
    }}>
      <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem', color: '#00E5FF', letterSpacing: '0.14em', marginBottom: 6 }}>
        TRAINING LOSS
      </div>
      <svg width={W} height={H} style={{ display: 'block' }}>
        <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
        <line x1={0} y1={0} x2={0} y2={H} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
        {pts.length > 1 && (
          <path d={pathD} fill="none" stroke="#00E5FF" strokeWidth={1.5}
            style={{ filter: 'drop-shadow(0 0 3px #00E5FF)' }} />
        )}
      </svg>
      <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.48rem', color: 'rgba(255,255,255,0.35)', marginTop: 5 }}>
        EPOCH {epoch}/100 · LOSS {loss.toFixed(4)}
      </div>
    </div>
  );
}

// ── Training HUD ─────────────────────────────────────────────────────────────
function TrainingHUD({ epoch, loss, trainDone, visible }: {
  epoch: number; loss: number; trainDone: boolean; visible: boolean;
}) {
  if (!visible) return null;
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      style={{
        position: 'absolute', top: 16, right: 16, zIndex: 10,
        background: 'rgba(2,2,8,0.88)', border: '1px solid rgba(0,229,255,0.22)',
        borderRadius: 6, padding: '10px 14px', pointerEvents: 'none', minWidth: 170,
      }}
    >
      {([
        ['STATUS', trainDone ? '✓ CONVERGED' : 'TRAINING...'],
        ['EPOCH',  `${epoch} / 100`],
        ['LOSS',   loss.toFixed(4)],
        ['LR',     '0.001'],
        ['OPTIM',  'ADAM'],
        ['NODES',  `${ACH_DATA.length + SKILL_DATA.length}`],
        ['EDGES',  `${EDGE_DEFS.length}`],
      ] as [string, string][]).map(([k, v]) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 4 }}>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem', color: 'rgba(255,255,255,0.28)', letterSpacing: '0.1em' }}>{k}</span>
          <motion.span
            animate={!trainDone && k === 'STATUS' ? { opacity: [1, 0.4, 1] } : {}}
            transition={{ duration: 0.9, repeat: Infinity }}
            style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem', color: trainDone ? '#AAFF00' : '#00E5FF', letterSpacing: '0.08em' }}
          >{v}</motion.span>
        </div>
      ))}
    </motion.div>
  );
}

// ── Detail Panel ─────────────────────────────────────────────────────────────
function AchDetailPanel({
  ach, onClose,
}: {
  ach: typeof ACH_DATA[number] | null;
  onClose: () => void;
}) {
  const scrambled = useScramble(ach?.stat ?? '', !!ach, 200);
  const [r, g, b] = ach ? hexToRgb(ach.color) : [0, 229, 255];

  // FIX: close button hover state via React state
  const [closeHover, setCloseHover] = useState(false);

  return (
    <AnimatePresence>
      {ach && (
        <motion.div
          key={ach.id}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 60 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          style={{
            position: 'absolute', top: 0, right: 0, bottom: 0, width: 280, zIndex: 20,
            background: 'rgba(2,2,10,0.97)',
            borderLeft: `1px solid rgba(${r},${g},${b},0.35)`,
            padding: '28px 22px',
            display: 'flex', flexDirection: 'column', gap: 0,
          }}
        >
          {/* Close */}
          <button
            onClick={onClose}
            onMouseEnter={() => setCloseHover(true)}
            onMouseLeave={() => setCloseHover(false)}
            style={{
              position: 'absolute', top: 14, right: 14,
              background: closeHover ? `rgba(${r},${g},${b},0.15)` : 'none',
              border: `1px solid rgba(${r},${g},${b},${closeHover ? 0.7 : 0.35})`,
              color: `rgba(${r},${g},${b},${closeHover ? 1 : 0.7})`,
              cursor: 'pointer',
              fontFamily: "'JetBrains Mono',monospace", fontSize: '0.6rem',
              padding: '3px 8px', borderRadius: 3, letterSpacing: '0.1em',
              transition: 'all 0.15s ease',
            }}
          >✕ CLOSE</button>

          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: `rgba(${r},${g},${b},0.45)`, letterSpacing: '0.18em', marginBottom: 8 }}>
            {ach.code}
          </div>

          <div style={{
            display: 'inline-block', alignSelf: 'flex-start',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem',
            color: `rgba(${r},${g},${b},0.9)`,
            border: `1px solid rgba(${r},${g},${b},0.4)`,
            background: `rgba(${r},${g},${b},0.08)`,
            padding: '3px 10px', borderRadius: 3, letterSpacing: '0.14em', marginBottom: 20,
          }}>{ach.tier}</div>

          <div style={{
            fontFamily: "'Rajdhani',sans-serif", fontWeight: 900,
            fontSize: 'clamp(2.2rem,4vw,3rem)', lineHeight: 1,
            color: `rgb(${r},${g},${b})`,
            textShadow: `0 0 30px rgba(${r},${g},${b},0.6)`,
            marginBottom: 6, fontVariantNumeric: 'tabular-nums',
          }}>{scrambled}</div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.55rem', color: `rgba(${r},${g},${b},0.4)`, marginBottom: 22 }}>
            {ach.statSub}
          </div>

          <div style={{ fontFamily: "'Rajdhani',sans-serif", fontWeight: 800, fontSize: '1.15rem', color: 'rgba(230,230,244,0.92)', letterSpacing: '0.05em', marginBottom: 4 }}>
            {ach.title}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: 'rgba(180,180,220,0.3)', marginBottom: 22 }}>
            {ach.subtitle}
          </div>

          <div style={{ height: 1, background: `linear-gradient(90deg, rgba(${r},${g},${b},0.5), transparent)`, marginBottom: 22 }} />

          <div style={{
            background: `rgba(${r},${g},${b},0.05)`,
            border: `1px solid rgba(${r},${g},${b},0.15)`,
            borderRadius: 5, padding: '12px 14px',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '0.62rem',
            color: 'rgba(200,200,230,0.55)', lineHeight: 1.75, marginBottom: 22,
          }}>
            <span style={{ color: `rgba(${r},${g},${b},0.6)` }}>{'> '}</span>
            {ach.detail}
            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.7, repeat: Infinity }} style={{ color: `rgb(${r},${g},${b})` }}>_</motion.span>
          </div>

          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem', color: `rgba(${r},${g},${b},0.5)`, letterSpacing: '0.1em', marginBottom: 8 }}>
            RANK SCORE · {ach.progress}%
          </div>
          <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${ach.progress}%` }}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                height: '100%', background: `rgba(${r},${g},${b},0.85)`,
                boxShadow: `0 0 8px rgba(${r},${g},${b},0.8)`,
                borderRadius: 2,
              }}
            />
          </div>

          <div style={{
            position: 'absolute', bottom: -10, right: 16,
            fontFamily: "'Rajdhani',sans-serif", fontWeight: 900, fontSize: '7rem',
            color: `rgba(${r},${g},${b},0.04)`, lineHeight: 1,
            userSelect: 'none', pointerEvents: 'none',
          }}>{ach.rank}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── GlitchTitle ──────────────────────────────────────────────────────────────
function GlitchTitle({ inView }: { inView: boolean }) {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    if (!inView) return;
    let reset: ReturnType<typeof setTimeout>;
    const iv = setInterval(() => {
      setGlitch(true);
      reset = setTimeout(() => setGlitch(false), 200);
    }, 5000);
    return () => { clearInterval(iv); clearTimeout(reset); };
  }, [inView]);

  const ghost = (col: string, off: string) => (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', margin: 0,
      fontFamily: "'Rajdhani',sans-serif", fontWeight: 900,
      fontSize: 'clamp(2.6rem,7.5vw,5rem)', lineHeight: 0.88, letterSpacing: '-0.03em',
      color: 'transparent', WebkitTextStroke: `2px ${col}`,
      opacity: 0.85, transform: `translate(${off})`,
    }}>NEURAL<br /><span>NETWORK</span></div>
  );

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {glitch && ghost('#FF003C', '-5px, 2px')}
      {glitch && ghost('#00FFFF', '5px, -2px')}
      <h2 style={{
        margin: 0,
        fontFamily: "'Rajdhani',sans-serif", fontWeight: 900,
        fontSize: 'clamp(2.6rem,7.5vw,5rem)', lineHeight: 0.88,
        letterSpacing: '-0.03em', opacity: glitch ? 0.5 : 1, transition: 'opacity 0.04s',
        textShadow: '0 8px 40px rgba(0,0,0,0.7)',
      }}>
        NEURAL<br />
        <span style={{ color: 'transparent', WebkitTextStroke: '2px #AAFF00', textShadow: '0 0 40px rgba(170,255,0,0.25)' }}>
          NETWORK
        </span>
      </h2>
    </div>
  );
}

// ── NetworkCanvas ─────────────────────────────────────────────────────────────
function NetworkCanvas({
  inView,
  onSelect,
  selectedId,
}: {
  inView: boolean;
  onSelect: (id: string | null) => void;
  selectedId: string | null;
}) {
  const canvasRef       = useRef<HTMLCanvasElement>(null);
  const wrapRef         = useRef<HTMLDivElement>(null);
  const simRef          = useRef<SimState | null>(null);
  const rafRef          = useRef<number>(0);
  const lastRef         = useRef<number>(0);
  // FIX #4 — track selectedId in a ref so ResizeObserver closure always sees latest value
  const selectedIdRef   = useRef<string | null>(selectedId);
  const pausedRef       = useRef<boolean>(false);

  const [epoch, setEpoch]  = useState(0);
  const [loss,  setLoss]   = useState(1.0);
  const [trainDone, setTD] = useState(false);
  const [hovId, setHovId]  = useState<string | null>(null);

  // Keep selectedIdRef in sync
  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  // Init canvas & sim
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap   = wrapRef.current;
    if (!canvas || !wrap) return;

    const dpr = window.devicePixelRatio || 1;
    const W   = wrap.clientWidth;
    const H   = 520;

    canvas.width        = W * dpr;
    canvas.height       = H * dpr;
    canvas.style.width  = `${W}px`;
    canvas.style.height = `${H}px`;

    const ctx = canvas.getContext('2d')!;
    // FIX #2 — use setTransform (absolute) so resize never double-scales
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    simRef.current = initSim(W, H);
    simRef.current.selectedId = selectedIdRef.current;

    const loop = (now: number) => {
      // FIX #9 — skip frame if tab hidden
      if (pausedRef.current) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const dt  = Math.min((now - (lastRef.current || now)) / 1000, 0.05);
      lastRef.current = now;
      const sim = simRef.current!;

      stepPhysics(sim);
      updateTraining(sim, now);
      updateActivations(sim, dt);

      if (sim.trainStart >= 0) {
        const t = Math.min((now - sim.trainStart) / TRAIN_MS, 1);
        setEpoch(Math.round(t * 100));
        setLoss(+(Math.exp(-3.2 * t) * 0.95 + 0.045).toFixed(4));
        if (t >= 1 && !trainDone) setTD(true);
      }

      renderNetwork(ctx, sim, W, H, dpr, now);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    // FIX #9 — pause loop when tab is hidden
    const onVisibility = () => { pausedRef.current = document.hidden; };
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(() => {
      const nW = wrap.clientWidth;
      canvas.width        = nW * dpr;
      canvas.height       = H * dpr;
      canvas.style.width  = `${nW}px`;
      canvas.style.height = `${H}px`;
      // FIX #2 — absolute transform, not additive scale()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // FIX #4 — use ref so we always have the latest selectedId
      simRef.current = initSim(nW, H);
      simRef.current.selectedId = selectedIdRef.current;
    });
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kick off training when inView
  useEffect(() => {
    if (!inView || !simRef.current) return;
    if (simRef.current.trainStart < 0)
      simRef.current.trainStart = performance.now();
  }, [inView]);

  // Sync selectedId into sim
  useEffect(() => {
    if (simRef.current) simRef.current.selectedId = selectedId;
  }, [selectedId]);

  // ── Hit-test helper ──
  const hitNode = useCallback((
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    targetType?: 'achievement',
  ): string | null => {
    const sim = simRef.current;
    if (!sim) return null;
    const rect = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect();
    let cx: number, cy: number;
    if ('touches' in e) {
      cx = e.changedTouches[0].clientX - rect.left;
      cy = e.changedTouches[0].clientY - rect.top;
    } else {
      cx = e.clientX - rect.left;
      cy = e.clientY - rect.top;
    }
    let found: string | null = null;
    sim.nodes.forEach(n => {
      const dx = n.x - cx, dy = n.y - cy;
      if (Math.sqrt(dx * dx + dy * dy) < n.r + 12) {
        if (!targetType || n.type === targetType) found = n.id;
      }
    });
    return found;
  }, []);

  // FIX #1 — onMouseLeave resets hoveredId
  const onMouseLeave = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    sim.hoveredId = null;
    setHovId(null);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let found: string | null = null;
    sim.nodes.forEach(n => {
      const dx = n.x - mx, dy = n.y - my;
      if (Math.sqrt(dx * dx + dy * dy) < n.r + 10) found = n.id;
    });
    if (found !== sim.hoveredId) {
      sim.hoveredId = found;
      setHovId(found);
      // FIX #13 — allow hover pulses even before training completes (but only on edges that exist)
      if (found) fireHoverPulses(sim, found);
    }
  }, []);

  const onClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const found = hitNode(e, 'achievement');
    onSelect(found === selectedId ? null : found);
  }, [hitNode, onSelect, selectedId]);

  // FIX #10 — touch support for mobile
  const onTouchEnd = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const found = hitNode(e, 'achievement');
    if (found !== undefined) onSelect(found === selectedId ? null : found);
  }, [hitNode, onSelect, selectedId]);

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%', height: 520 }}>
      <canvas
        ref={canvasRef}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onClick={onClick}
        onTouchEnd={onTouchEnd}
        style={{ display: 'block', cursor: hovId ? 'pointer' : 'default', touchAction: 'none' }}
      />
      <LossGraph loss={loss} epoch={epoch} visible={epoch > 0} />
      <TrainingHUD epoch={epoch} loss={loss} trainDone={trainDone} visible={inView} />
      {epoch === 0 && inView && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem',
          color: 'rgba(0,229,255,0.45)', letterSpacing: '0.22em',
          pointerEvents: 'none',
        }}>
          INITIALISING NEURAL SUBSTRATE…
        </div>
      )}
      {trainDone && !hovId && !selectedId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            position: 'absolute', bottom: 80, left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '0.5rem',
            color: 'rgba(170,255,0,0.45)', letterSpacing: '0.2em',
            pointerEvents: 'none', whiteSpace: 'nowrap',
          }}
        >
          HOVER NODE → ACTIVATE · CLICK ACHIEVEMENT → TELEMETRY
        </motion.div>
      )}
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export default function Achievements() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedAch = selectedId
    ? ACH_DATA.find(a => a.id === selectedId) ?? null
    : null;

  return (
    <section
      id="achievements"
      ref={ref}
      style={{
        padding: 'clamp(4rem,10vw,9rem) clamp(1.5rem,6vw,6rem)',
        position: 'relative', zIndex: 2, overflow: 'hidden',
        background: 'transparent',
      }}
    >
      {/* Background orbs */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <motion.div
          animate={{ opacity: [0.18, 0.42, 0.18], scale: [1, 1.2, 1], x: [0, 28, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '5%', left: '-10%', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(170,255,0,0.04) 0%, transparent 65%)' }}
        />
        <motion.div
          animate={{ opacity: [0.15, 0.38, 0.15], scale: [1, 1.25, 1], x: [0, -22, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          style={{ position: 'absolute', bottom: '5%', right: '-8%', width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,255,0.035) 0%, transparent 65%)' }}
        />
      </div>

      <div className="max-w-6xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>

        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7, type: 'spring' }}
          style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}
        >
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.76rem', color: '#00E5FF', letterSpacing: '0.26em', display: 'flex', alignItems: 'center', gap: 10 }}>
            <motion.span
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ width: 7, height: 7, background: '#00E5FF', display: 'inline-block', boxShadow: '0 0 10px #00E5FF' }}
            />
            04. Achievements
          </span>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,#00E5FF50,rgba(0,229,255,0.06),transparent)' }} />
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, delay: 0.08 }}
          style={{ marginBottom: 10 }}
        >
          <GlitchTitle inView={inView} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 32, height: 2, background: '#FF2060', boxShadow: '0 0 8px #FF2060' }}
            />
            <p style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.62rem', color: '#484868', letterSpacing: '0.18em' }}>
              FORCE-DIRECTED GRAPH · SPRING PHYSICS · LIVE ACTIVATION
            </p>
          </div>
        </motion.div>

        {/* Canvas + Detail Panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.9 }}
          style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <NetworkCanvas
            inView={inView}
            onSelect={setSelectedId}
            selectedId={selectedId}
          />
          <AchDetailPanel ach={selectedAch} onClose={() => setSelectedId(null)} />
        </motion.div>

      </div>
    </section>
  );
}