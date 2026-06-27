import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import * as workProjectService from '../services/workProjectService';
import TechTag from '../components/ui/TechTag/TechTag';
import MediaGalleryBox from '../components/sections/MediaGalleryBox/MediaGalleryBox';
import FullscreenViewer from '../components/ui/FullscreenViewer/FullscreenViewer';
import styles from './ProjectDetailPage.module.css';
import workProjectsFallback from '../data/workProjects';

// ── Normalise raw API row to camelCase shape ─────────────────
function normalise(project) {
  return {
    ...project,
    contributionType: project.contributionType ?? project.contribution_type,
    techStack:        project.techStack        ?? project.tech_stack ?? [],
    detailPageRoute:  project.detailPageRoute  ?? `/work/${project.slug}`,
  };
}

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
        <Link to="/work" className={styles.backLink}>
          ← Back to Work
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
        <Link to="/work" className={styles.backLink}>
          ← Back to Work
        </Link>
      </div>
    </div>
  );
}

// ── Project detail view ──────────────────────────────────────
function ProjectDetail({ project }) {
  const [viewerState, setViewerState] = useState(null);

  const {
    title,
    subheading,
    description,
    long_description,
    contributionType,
    techStack,
    media,
  } = project;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* ── Back link ── */}
        <Link to="/work" className={styles.backLink}>
          ← Back to Work
        </Link>

        {/* ── Detail layout ── */}
        <article className={styles.detail} aria-labelledby="project-detail-title">
          {/* ── Content column ── */}
          <div className={styles.content}>
            {/* Title */}
            <h1 id="project-detail-title" className={styles.title}>
              {title}
            </h1>

            {/* Subheading */}
            {subheading && (
              <p className={styles.subheading}>{subheading}</p>
            )}

            {/* Contribution type badge */}
            {contributionType && (
              <span className={styles.contributionBadge}>{contributionType}</span>
            )}

            {/* Description */}
            {description && (
              <p className={styles.description}>{description}</p>
            )}

            {/* Long description */}
            {long_description && (
              <div className={styles.longDescription}>
                <h2 className={styles.sectionHeading}>About this project</h2>
                <p className={styles.longDescriptionText}>{long_description}</p>
              </div>
            )}

            {/* Tech stack */}
            {techStack && techStack.length > 0 && (
              <div className={styles.techStack} aria-label="Technologies used">
                {techStack.map((tech) => (
                  <TechTag key={tech} label={tech} />
                ))}
              </div>
            )}
          </div>

          {/* ── Media column ── */}
          {media && media.length > 0 && (
            <div className={styles.media}>
              <MediaGalleryBox
                media={media}
                onOpenViewer={(idx) => setViewerState({ media, initialIndex: idx })}
              />
            </div>
          )}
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
function ProjectDetailPage() {
  const { slug } = useParams();
  const dummyProject = workProjectsFallback?.find(p => p.slug === slug);
  const [project, setProject]   = useState(dummyProject ? normalise(dummyProject) : null);
  const [loading, setLoading]   = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError]       = useState(null);

  useEffect(() => {
    let cancelled = false;
    setNotFound(false);
    setError(null);

    workProjectService.getWorkProjectBySlug(slug)
      .then(data => {
        if (!cancelled) {
          setProject(normalise(data));
          setNotFound(false);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[ProjectDetailPage] API error, using fallback:', err.message);
          const dummyProject = workProjectsFallback?.find(p => p.slug === slug);
          if (dummyProject) {
            setProject(normalise(dummyProject));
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
  }, [slug]);

  if (loading)  return <LoadingState />;
  if (notFound) return <NotFoundState />;
  if (error)    return <ErrorState />;
  return <ProjectDetail project={project} />;
}

export default ProjectDetailPage;
