import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { innerPageHeroData } from '../../../data/innerPageHeroData';
import styles from './InnerPageHero.module.css';

// ── Framer Motion variants (mirrors Hero.jsx) ───────────────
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
function InnerPageHero({ pageKey }) {
  const navigate = useNavigate();
  const entry = innerPageHeroData[pageKey];

  if (!entry) {
    console.warn(`[InnerPageHero] Unknown pageKey: "${pageKey}"`);
    return null;
  }

  const { title, highlightWord, subtitle, backgroundWord, cta } = entry;

  // Build the title with optional highlighted word
  const renderTitle = () => {
    if (!highlightWord || !title.includes(highlightWord)) {
      return title;
    }
    const parts = title.split(highlightWord);
    return (
      <>
        {parts[0]}
        <span className={styles.highlight}>{highlightWord}</span>
        {parts[1]}
      </>
    );
  };

  return (
    <section className={styles.hero} aria-labelledby="inner-hero-heading">
      {/* Large faded typographic background layer */}
      {backgroundWord && (
        <span className={styles.backgroundWord} aria-hidden="true">
          {backgroundWord}
        </span>
      )}

      {/* Staggered content */}
      <motion.div
        className={styles.content}
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.h1
          id="inner-hero-heading"
          variants={item}
          className={styles.title}
        >
          {renderTitle()}
        </motion.h1>

        <motion.p variants={item} className={styles.subtitle}>
          {subtitle}
        </motion.p>

        {cta && (
          <motion.button
            variants={item}
            className={styles.cta}
            onClick={() => navigate(cta.route)}
            aria-label={cta.label}
          >
            {cta.label}
          </motion.button>
        )}
      </motion.div>
    </section>
  );
}

export default InnerPageHero;
