'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = (href: string) => {
    setMenuOpen(false);
    setActive(href);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: scrolled
          ? 'rgba(4, 4, 10, 0.85)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(0,245,255,0.08)' : '1px solid transparent',
        transition: 'all 0.4s ease',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="relative group"
        >
          <span
            className="glitch text-glow-cyan"
            data-text="PG"
            style={{
              fontFamily: 'Rajdhani, sans-serif',
              fontWeight: 700,
              fontSize: '1.4rem',
              color: 'var(--cyan)',
              letterSpacing: '0.05em',
            }}
          >
            PG
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.65rem',
              color: 'var(--muted)',
              marginLeft: '8px',
              letterSpacing: '0.1em',
            }}
          >
            v2.0.0
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map((link, i) => (
            <motion.button
              key={link.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07 }}
              onClick={() => handleClick(link.href)}
              className="link-hover"
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.75rem',
                letterSpacing: '0.08em',
                color: active === link.href ? 'var(--cyan)' : 'rgba(232,232,240,0.6)',
                textTransform: 'uppercase',
                background: 'none',
                border: 'none',
                transition: 'color 0.2s',
              }}
            >
              <span style={{ color: 'var(--cyan)', marginRight: '2px', opacity: 0.5 }}>0{i + 1}.</span>
              {link.label}
            </motion.button>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-2"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <motion.span
            animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
            style={{ width: 22, height: 1.5, background: 'var(--cyan)', display: 'block', transformOrigin: 'center' }}
          />
          <motion.span
            animate={menuOpen ? { opacity: 0, x: 10 } : { opacity: 1, x: 0 }}
            style={{ width: 22, height: 1.5, background: 'var(--cyan)', display: 'block' }}
          />
          <motion.span
            animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
            style={{ width: 22, height: 1.5, background: 'var(--cyan)', display: 'block', transformOrigin: 'center' }}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: 'rgba(4, 4, 10, 0.96)',
              backdropFilter: 'blur(20px)',
              borderTop: '1px solid rgba(0,245,255,0.08)',
            }}
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {links.map((link, i) => (
                <motion.button
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => handleClick(link.href)}
                  className="text-left"
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.9rem',
                    color: 'var(--text)',
                    background: 'none',
                    border: 'none',
                    letterSpacing: '0.1em',
                  }}
                >
                  <span style={{ color: 'var(--cyan)', marginRight: '8px' }}>0{i + 1}.</span>
                  {link.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
