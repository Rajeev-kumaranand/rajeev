import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MediaGalleryBox.module.css';

// ── Framer Motion slide variants ────────────────────────────
function getSlideVariants(direction) {
  return {
    enter: { opacity: 0, x: direction > 0 ? 40 : -40 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: direction > 0 ? -40 : 40 },
  };
}

// ── Play button SVG overlay ──────────────────────────────────
function PlayOverlay() {
  return (
    <div className={styles.playOverlay} aria-hidden="true">
      <svg
        className={styles.playIcon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="24" fill="rgba(0,0,0,0.55)" />
        <polygon points="19,14 38,24 19,34" fill="white" />
      </svg>
    </div>
  );
}

// ── Component ────────────────────────────────────────────────
function MediaGalleryBox({ media, onOpenViewer }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hiddenImages, setHiddenImages] = useState({});
  // Track slide direction: +1 = forward, -1 = backward
  const directionRef = useRef(1);
  const prevIndexRef = useRef(0);
  // State mirror of directionRef so render re-computes variants correctly
  const [direction, setDirection] = useState(1);

  const isEmpty = !media || media.length === 0;

  // ── Auto-advance interval ──────────────────────────────────
  useEffect(() => {
    if (isEmpty || isHovered) return;

    const id = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % media.length;
        directionRef.current = 1;
        prevIndexRef.current = prev;
        setDirection(1);
        return next;
      });
    }, 3000);

    return () => clearInterval(id);
  }, [isEmpty, isHovered, media]);

  // Guard: return null for empty/undefined media
  if (isEmpty) return null;

  const currentItem = media[activeIndex];

  // ── Handlers ──────────────────────────────────────────────
  function handleDotClick(e, index) {
    e.stopPropagation();
    const newDir = index > activeIndex ? 1 : -1;
    directionRef.current = newDir;
    prevIndexRef.current = activeIndex;
    setDirection(newDir);
    setActiveIndex(index);
  }

  function handleContainerClick() {
    onOpenViewer(activeIndex);
  }

  function handleImageError(src) {
    setHiddenImages((prev) => ({ ...prev, [src]: true }));
  }

  const slideVariants = getSlideVariants(direction);

  return (
    <div
      className={styles.gallery}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleContainerClick}
      role="button"
      tabIndex={0}
      aria-label="Open media viewer"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleContainerClick();
        }
      }}
    >
      {/* ── Media display area ── */}
      <div className={styles.mediaWrapper}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeIndex}
            className={styles.mediaItem}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          >
            {!hiddenImages[currentItem.src] && (
              <img
                src={currentItem.src}
                alt={currentItem.alt}
                className={styles.image}
                onError={() => handleImageError(currentItem.src)}
                draggable={false}
              />
            )}

            {/* Play overlay for video items */}
            {currentItem.type === 'video' && <PlayOverlay />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Dot indicators ── */}
      {media.length > 1 && (
        <div
          className={styles.dots}
          role="tablist"
          aria-label="Media gallery navigation"
          onClick={(e) => e.stopPropagation()}
        >
          {media.map((_, index) => (
            <button
              key={index}
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Go to media item ${index + 1}`}
              className={[styles.dot, index === activeIndex ? styles.dotActive : ''].join(' ')}
              onClick={(e) => handleDotClick(e, index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MediaGalleryBox;
