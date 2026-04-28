import { useState } from 'react';
import InnerPageHero from '../components/ui/InnerPageHero/InnerPageHero';
import useGalleryData from '../hooks/useGalleryData';
import styles from './GalleryPage.module.css';

// ── GalleryItem ──────────────────────────────────────────────
// Renders a single gallery item as <img> or <video>.
// Images use an onError handler to hide broken images and show a placeholder.
function GalleryItem({ item }) {
  const [imgError, setImgError] = useState(false);

  if (item.type === 'video') {
    return (
      <figure className={styles.item}>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          className={styles.media}
          src={item.src}
          autoPlay
          muted
          loop
          playsInline
          aria-label={item.alt || 'Gallery video'}
        />
        {item.caption && (
          <figcaption className={styles.caption}>{item.caption}</figcaption>
        )}
      </figure>
    );
  }

  // Default: image
  return (
    <figure className={styles.item}>
      {imgError ? (
        <div className={styles.placeholder} aria-label="Image unavailable" role="img">
          <svg
            className={styles.placeholderIcon}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span className={styles.placeholderText}>Image unavailable</span>
        </div>
      ) : (
        <img
          className={styles.media}
          src={item.src}
          alt={item.alt || ''}
          onError={() => setImgError(true)}
        />
      )}
      {item.caption && (
        <figcaption className={styles.caption}>{item.caption}</figcaption>
      )}
    </figure>
  );
}

// ── GalleryPage ──────────────────────────────────────────────
function GalleryPage() {
  const { data: items, loading, error } = useGalleryData();

  return (
    <div className={styles.page}>
      <InnerPageHero pageKey="gallery" />

      <section className={styles.grid} aria-label="Gallery">
        {loading && (
          <div className={styles.loading} role="status" aria-live="polite">
            Loading gallery...
          </div>
        )}

        {!loading && error && (
          <div className={styles.error} role="alert">
            Failed to load gallery.
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className={styles.empty}>No gallery items yet.</div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className={styles.gridInner}>
            {items.map(item => (
              <GalleryItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default GalleryPage;
