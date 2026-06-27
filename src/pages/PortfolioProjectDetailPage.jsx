import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { AnimatePresence } from 'framer-motion';
import apiClient from '../api/client';
import TechTag from '../components/ui/TechTag/TechTag';
import MediaGalleryBox from '../components/sections/MediaGalleryBox/MediaGalleryBox';
import FullscreenViewer from '../components/ui/FullscreenViewer/FullscreenViewer';
import styles from './PortfolioProjectDetailPage.module.css';
import projectsFallback from '../data/projects.json';

// ── Loading state ────────────────────────────────────────────
function LoadingState() {
  return (
    <div className={styles.page}>
      <div className={styles.statusWrapper} role="status" aria-live="polite">
        <div className={styles.loading}>Loading project...</div>
      </div>
    </div>
  );
}

// ── Not-found state ──────────────────────────────────────────
function NotFoundState() {
  return (
    <div className={styles.page}>
      <div className={styles.statusWrapper} role="alert">
        <h1 className={styles.statusTitle}>Project not found</h1>
        <p className={styles.statusMessage}>
          The project you&apos;re looking for doesn&apos;t exist or may have been removed.
        </p>
        <Link to="/#projects" className={styles.backLink}>
          ← Back to Projects
        </Link>
      </div>
    </div>
  );
}

// ── Error state ──────────────────────────────────────────────
function ErrorState() {
  return (
    <div className={styles.page}>
      <div className={styles.statusWrapper} role="alert">
        <h1 className={styles.statusTitle}>Something went wrong</h1>
        <p className={styles.statusMessage}>
          Failed to load the project. Please try again later.
        </p>
        <Link to="/#projects" className={styles.backLink}>
          ← Back to Projects
        </Link>
      </div>
    </div>
  );
}

// ── Project detail view ──────────────────────────────────────
function ProjectDetail({ project, media }) {
  const [imgHidden, setImgHidden] = useState(false);
  const [viewerState, setViewerState] = useState(null);

  const {
    title,
    description,
    long_description,
    tech,
    features,
    live,
    github,
    image,
    featured,
  } = project;
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* ── Back link ── */}
        <Link to="/#projects" className={styles.backLink}>
          ← Back to Projects
        </Link>

        {/* ── Detail layout ── */}
        <article className={styles.detail} aria-labelledby="project-detail-title">
          {/* ── Hero image ── */}
          {image && !imgHidden && (
            <div className={styles.imageWrapper}>
              <img
                src={image}
                alt={title}
                className={styles.image}
                onError={() => setImgHidden(true)}
              />
            </div>
          )}

          {/* ── Content ── */}
          <div className={styles.content}>
            {/* Title row */}
            <div className={styles.titleRow}>
              <h1 id="project-detail-title" className={styles.title}>
                {title}
              </h1>
              {featured && (
                <span className={styles.featuredBadge} aria-label="Featured project">
                  Featured
                </span>
              )}
            </div>

            {/* Short description */}
            {description && (
              <p className={styles.description}>{description}</p>
            )}
            {/* ── Media gallery ── */}
          {media && media.length > 0 && (
            <div className={styles.mediaSection}>
              <h2 className={styles.sectionHeading}>Media</h2>
              <MediaGalleryBox
                media={media}
                onOpenViewer={(idx) => setViewerState({ media, initialIndex: idx })}
              />
            </div>
          )}
            {/* Long description */}
            {long_description && (
              <div className={styles.longDescription}>
                <h2 className={styles.sectionHeading}>About this project</h2>
                <p className={styles.longDescriptionText}>{long_description}</p>
              </div>
            )}

            {/* Tech stack */}
            {tech && tech.length > 0 && (
              <div className={styles.techSection}>
                <h2 className={styles.sectionHeading}>Tech Stack</h2>
                <div className={styles.tagRow} aria-label="Technologies used">
                  {tech.map((t) => (
                    <TechTag key={t} label={t} />
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            {features && features.length > 0 && (
              <div className={styles.featuresSection}>
                <h2 className={styles.sectionHeading}>Features</h2>
                <ul className={styles.featuresList}>
                  {features.map((feature) => (
                    <li key={feature} className={styles.featureItem}>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action links */}
            <div className={styles.actions}>
              {live && (
                <a
                  href={live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.actionLink}
                  aria-label={`View live demo of ${title}`}
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              )}
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.actionLink}
                  aria-label={`View GitHub repository for ${title}`}
                >
                  <FaGithub size={16} aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* ── Media gallery ── */}
          {/* {media && media.length > 0 && (
            <div className={styles.mediaSection}>
              <h2 className={styles.sectionHeading}>Media</h2>
              <MediaGalleryBox
                media={media}
                onOpenViewer={(idx) => setViewerState({ media, initialIndex: idx })}
              />
            </div>
          )} */}
        </article>
      </div>

      {/* ── Fullscreen viewer ── */}
      <AnimatePresence>
        {viewerState && (
          <FullscreenViewer
            media={viewerState.media}
            initialIndex={viewerState.initialIndex}
            onClose={() => setViewerState(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────
function PortfolioProjectDetailPage() {
  const { id } = useParams();
  const dummyProject = projectsFallback?.find(p => p.id === id);
  const [project, setProject]   = useState(dummyProject || null);
  const [media, setMedia]       = useState(dummyProject?.media || []);
  const [loading, setLoading]   = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError]       = useState(null);

  useEffect(() => {
    let cancelled = false;
    setNotFound(false);
    setError(null);

    // First fetch the project to get its numeric id, then fetch media using that id.
    // The route param `id` is the string project_id (e.g. "marine-website"), but
    // the projects_media table uses the numeric id as the foreign key.
    apiClient.get(`/projects/${id}`)
      .then(projectData => {
        if (cancelled) return;
        setProject(projectData);
        setNotFound(false);
        setError(null);
        // Use the numeric id from the project row, not the string slug from the URL
        return apiClient.get(`/projects/${projectData.id}/media`).catch(() => []);
      })
      .then(mediaData => {
        if (!cancelled) setMedia(mediaData || []);
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[PortfolioProjectDetailPage] API error, using fallback:', err.message);
          const dummyProject = projectsFallback?.find(p => p.id === id);
          if (dummyProject) {
            setProject(dummyProject);
            setMedia(dummyProject.media || []);
            setNotFound(false);
            setError(null);
          } else {
            if (err.status === 404) setNotFound(true);
            else setError(err);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id]);

  if (loading)  return <LoadingState />;
  if (notFound) return <NotFoundState />;
  if (error)    return <ErrorState />;
  return <ProjectDetail project={project} media={media} />;
}

export default PortfolioProjectDetailPage;
