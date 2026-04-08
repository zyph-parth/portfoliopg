'use client';
import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const trailX = useMotionValue(-100);
  const trailY = useMotionValue(-100);

  const springX = useSpring(trailX, { stiffness: 80, damping: 18 });
  const springY = useSpring(trailY, { stiffness: 80, damping: 18 });

  const isHoveringRef = useRef(false);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      trailX.set(e.clientX);
      trailY.set(e.clientY);
    };

    const over = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive =
        target.closest('a') ||
        target.closest('button') ||
        target.closest('[data-hover]');
      isHoveringRef.current = !!isInteractive;
      if (dotRef.current) {
        dotRef.current.style.transform = isInteractive
          ? 'translate(-50%, -50%) scale(2.5)'
          : 'translate(-50%, -50%) scale(1)';
        dotRef.current.style.background = isInteractive ? 'var(--magenta)' : 'var(--cyan)';
        dotRef.current.style.boxShadow = isInteractive
          ? '0 0 20px var(--magenta), 0 0 40px rgba(255,0,110,0.3)'
          : '0 0 16px var(--cyan), 0 0 32px rgba(0,245,255,0.3)';
      }
    };

    window.addEventListener('mousemove', move);
    document.addEventListener('mouseover', over);
    return () => {
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseover', over);
    };
  }, [cursorX, cursorY, trailX, trailY]);

  return (
    <>
      {/* Dot — follows mouse exactly */}
      <motion.div
        ref={dotRef}
        style={{ x: cursorX, y: cursorY }}
        className="fixed top-0 left-0 z-[10000] pointer-events-none"
        transition={{ type: 'tween', duration: 0 }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'var(--cyan)',
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 16px var(--cyan), 0 0 32px rgba(0,245,255,0.3)',
            transition: 'transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease',
          }}
        />
      </motion.div>

      {/* Ring — follows with spring lag */}
      <motion.div
        style={{ x: springX, y: springY }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none"
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid rgba(0, 245, 255, 0.4)',
            transform: 'translate(-50%, -50%)',
            backdropFilter: 'none',
          }}
        />
      </motion.div>
    </>
  );
}
