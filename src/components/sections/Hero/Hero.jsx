import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import useProfileData from '../../../hooks/useProfileData';
import styles from './Hero.module.css';

// Register GSAP ScrollTrigger plugin once at module level
gsap.registerPlugin(ScrollTrigger);

// ── Framer Motion variants ──────────────────────────────────
const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const item = {
  hidden: { y: 30, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

// ── Component ───────────────────────────────────────────────
function Hero({ onConnectClick }) {
  const { data: profile, loading } = useProfileData();

  const bgRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  // -----------------------------------------------------------------------
  const snowCanvasRef = useRef(null);

  // Destructure with safe defaults in case profile data is empty
  const {
    name = '',
    role = '',
    hero: {
      title = '',
      subtitle = '',
      ctaText = "Let's Connect",
      backgroundImage = '',
      backgroundVideo = '',
    } = {},
  } = profile;

  // ── Scroll listener for scroll indicator fade ──────────────
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ── GSAP ScrollTrigger parallax on background layer ────────
  useEffect(() => {
    const bgEl = bgRef.current;
    if (!bgEl) return;

    let trigger;
    try {
      trigger = gsap.to(bgEl, {
        y: '20%',
        ease: 'none',
        scrollTrigger: {
          trigger: bgEl.closest('section') || bgEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    } catch (err) {
      // If GSAP fails, Hero renders statically without parallax
      console.warn('[Hero] GSAP ScrollTrigger failed to initialize:', err);
    }

    return () => {
      try {
        if (trigger && trigger.scrollTrigger) {
          trigger.scrollTrigger.kill();
        }
      } catch (err) {
        // Ignore cleanup errors
      }
    };
  }, []);

// ── Neon Dust Canvas Animation (isolated, no conflict) ─────────
// ── Visible Neon Dust Canvas Animation ─────────
useEffect(() => {
  const canvas = snowCanvasRef.current;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let animationId;
  let width;
  let height;

  // More particles
  const particleCount =
    window.innerWidth < 768 ? 70 : 140;

  let particles = [];

  const palette = [
    "0,255,255",
    "140,82,255",
    "255,0,170"
  ];

  const mouse = {
    x: null,
    y: null,
    radius: 150
  };

  const resizeCanvas = () => {
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;
  };

  const createParticle = () => ({
    x: Math.random() * width,
    y: Math.random() * height,

    // Larger
    size: Math.random() * 2.5 + 0.8,

    vx: (Math.random() - 0.5) * 0.15,
    vy: (Math.random() - 0.5) * 0.15,

    // Brighter
    opacity: Math.random() * 0.22 + 0.12,

    // Stronger glow
    glow: Math.random() * 10 + 8,

    color:
      Math.random() < 0.6
        ? palette[0]
        : Math.random() < 0.9
        ? palette[1]
        : palette[2],

    angle: Math.random() * Math.PI * 2,

    // More sparks
    spark: Math.random() < 0.12,
    sparkPulse: Math.random() * Math.PI * 2
  });

  const initParticles = () => {
    particles = Array.from(
      { length: particleCount },
      createParticle
    );
  };

  const updateParticles = () => {

    if (document.hidden) {
      animationId =
        requestAnimationFrame(updateParticles);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {

      p.angle += 0.01;

      p.x += p.vx + Math.sin(p.angle) * 0.15;
      p.y += p.vy + Math.cos(p.angle) * 0.15;

      if (p.x > width) p.x = 0;
      if (p.x < 0) p.x = width;
      if (p.y > height) p.y = 0;
      if (p.y < 0) p.y = height;

      // stronger cursor interaction
      if (
        mouse.x !== null &&
        mouse.y !== null
      ) {

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;

        const dist = Math.sqrt(
          dx * dx + dy * dy
        );

        if (
          dist < mouse.radius &&
          dist > 0
        ) {
          const force =
            (mouse.radius - dist) /
            mouse.radius;

          p.x +=
            (dx / dist) *
            force *
            2;

          p.y +=
            (dy / dist) *
            force *
            2;
        }
      }

      let glow = p.glow;
      let opacity = p.opacity;

      if (p.spark) {

        p.sparkPulse += 0.05;

        const pulse =
          (Math.sin(p.sparkPulse) + 1) / 2;

        glow += pulse * 14;
        opacity += pulse * 0.35;
      }

      ctx.beginPath();

      ctx.shadowBlur = glow;

      ctx.shadowColor =
        `rgba(${p.color},1)`;

      ctx.fillStyle =
        `rgba(${p.color},${opacity})`;

      ctx.arc(
        p.x,
        p.y,
        p.size,
        0,
        Math.PI * 2
      );

      ctx.fill();

    });

    animationId =
      requestAnimationFrame(updateParticles);
  };

  const handleMouseMove = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  };

  const handleMouseLeave = () => {
    mouse.x = null;
    mouse.y = null;
  };

  resizeCanvas();
  initParticles();
  updateParticles();

  window.addEventListener(
    "resize",
    resizeCanvas,
    { passive: true }
  );

  window.addEventListener(
    "mousemove",
    handleMouseMove,
    { passive: true }
  );

  window.addEventListener(
    "mouseleave",
    handleMouseLeave
  );

  return () => {

    cancelAnimationFrame(
      animationId
    );

    window.removeEventListener(
      "resize",
      resizeCanvas
    );

    window.removeEventListener(
      "mousemove",
      handleMouseMove
    );

    window.removeEventListener(
      "mouseleave",
      handleMouseLeave
    );
  };

}, []);

  // Build background image style — only set when backgroundImage is non-empty
  const bgStyle = backgroundImage
    ? { backgroundImage: `url(${backgroundImage})` }
    : undefined;

  return (
    <section id="hero" className={styles.hero} aria-labelledby="hero-heading">
      {/* Background image layer */}
      <div ref={bgRef} className={styles.bg} style={bgStyle} aria-hidden="true" />

      {/* Optional background video — only rendered when backgroundVideo is a non-empty string */}
      {backgroundVideo && (
        <video
          className={styles.video}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        >
          <source src={backgroundVideo} />
        </video>
      )}

      <canvas
  ref={snowCanvasRef}
  className={styles.snow}
  aria-hidden="true"
/>

      {/* Dark overlay for WCAG AA contrast */}
      {/* <div className={styles.overlay} aria-hidden="true" /> */}

      {/* Staggered content */}
      <motion.div
        className={styles.content}
        variants={container}
        initial="hidden"
        animate="show"
      >
        {name && (
          <motion.p variants={item} className={styles.name}>
            {name}
          </motion.p>
        )}

        {role && (
          <motion.p variants={item} className={styles.role}>
            {role}
          </motion.p>
        )}

        {title && (
          <motion.h1
            id="hero-heading"
            variants={item}
            className={styles.title}
          >
            {title}
          </motion.h1>
        )}

        {subtitle && (
          <motion.p variants={item} className={styles.subtitle}>
            {subtitle}
          </motion.p>
        )}

        {ctaText && (
          <motion.button
            variants={item}
            className={styles.cta}
            onClick={onConnectClick ?? (() => {})}
            aria-label={`${ctaText} — open contact form`}
          >
            {ctaText}
          </motion.button>
        )}
      </motion.div>

      {/* Scroll indicator — fades out after 100px of scroll */}
      <div
        className={styles.scrollIndicator}
        style={{ opacity: scrollY > 100 ? 0 : 1 }}
        aria-hidden="true"
      >
        <ChevronDown />
      </div>
    </section>
  );
}

export default Hero;
