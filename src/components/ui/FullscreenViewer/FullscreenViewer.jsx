import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import styles from './FullscreenViewer.module.css';

// ── Framer Motion variants ───────────────────────────────────
const backdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const panelVariants = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.92 },
};

// ── Component ────────────────────────────────────────────────
function FullscreenViewer({ media, initialIndex, onClose }) {
  const clampedInitial = Math.max(0, Math.min(initialIndex, media.length - 1));
  const [currentIndex, setCurrentIndex] = useState(clampedInitial);
  const [imgError, setImgError] = useState(false);

  const containerRef = useRef(null);
  const closeRef = useRef(null);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const currentItem = media[currentIndex];

  // ── Navigation helpers ───────────────────────────────────
  const navigateLeft = useCallback(() => {
    setCurrentIndex((i) => (i - 1 + media.length) % media.length);
    setImgError(false);
  }, [media.length]);

  const navigateRight = useCallback(() => {
    setCurrentIndex((i) => (i + 1) % media.length);
    setImgError(false);
  }, [media.length]);

  // ── Keyboard handler ─────────────────────────────────────
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        navigateLeft();
      } else if (e.key === 'ArrowRight') {
        navigateRight();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, navigateLeft, navigateRight]);

  // ── Focus trap ───────────────────────────────────────────
  useEffect(() => {
    // Move focus to the modal container on mount
    if (containerRef.current) {
      containerRef.current.focus();
    }

    function handleTabTrap(e) {
      if (e.key !== 'Tab') return;

      // Collect focusable elements: close, prev, next
      const focusable = [closeRef.current, prevRef.current, nextRef.current].filter(Boolean);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        // Shift+Tab: if on first, wrap to last
        if (active === first || !focusable.includes(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab: if on last, wrap to first
        if (active === last || !focusable.includes(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleTabTrap);
    return () => document.removeEventListener('keydown', handleTabTrap);
  }, []);

  // ── Reset image error when index changes ─────────────────
  // (imgError is reset inside navigateLeft/navigateRight handlers)

  return (
    <>
      {/* ── Backdrop ── */}
      <motion.div
        className={styles.backdrop}
        variants={backdropVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.25 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Modal panel ── */}
      <motion.div
        ref={containerRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Media viewer"
        tabIndex={-1}
        variants={panelVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Close button ── */}
        <button
          ref={closeRef}
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close viewer"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M15 5L5 15M5 5l10 10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* ── Media display ── */}
        <div className={styles.mediaContainer}>
          {currentItem.type === 'video' ? (
            <video
              key={currentIndex}
              className={styles.video}
              src={currentItem.src}
              controls
              autoPlay
              aria-label={currentItem.alt}
            />
          ) : (
            !imgError && (
              <img
                key={currentIndex}
                className={styles.image}
                src={currentItem.src}
                alt={currentItem.alt}
                onError={() => setImgError(true)}
              />
            )
          )}
        </div>

        {/* ── Left navigation ── */}
        {media.length > 1 && (
          <button
            ref={prevRef}
            className={[styles.navBtn, styles.navBtnLeft].join(' ')}
            onClick={navigateLeft}
            aria-label="Previous media"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {/* ── Right navigation ── */}
        {media.length > 1 && (
          <button
            ref={nextRef}
            className={[styles.navBtn, styles.navBtnRight].join(' ')}
            onClick={navigateRight}
            aria-label="Next media"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M9 18l6-6-6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {/* ── Index indicator ── */}
        {media.length > 1 && (
          <div className={styles.counter} aria-live="polite" aria-atomic="true">
            {currentIndex + 1} / {media.length}
          </div>
        )}
      </motion.div>
    </>
  );
}

export default FullscreenViewer;
