import { Fragment, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import InnerPageHero from '../components/ui/InnerPageHero/InnerPageHero';
import ProjectShowcase from '../components/sections/ProjectShowcase/ProjectShowcase';
import FullscreenViewer from '../components/ui/FullscreenViewer/FullscreenViewer';
import useWorkProjectsData from '../hooks/useWorkProjectsData';
import styles from './WorkPage.module.css';

function WorkPage() {
  const [viewerState, setViewerState] = useState(null);
  const { data: workProjects, loading, error } = useWorkProjectsData();
  // viewerState shape: { media: [...], initialIndex: N } | null

  return (
    <div className={styles.page}>
      {/* ── Hero ── */}
      <InnerPageHero pageKey="work" />

      {/* ── Project showcases ── */}
      <section className={styles.showcases} aria-label="Work projects">
        {loading ? (
          <div className={styles.loading}>Loading work projects...</div>
        ) : !loading && workProjects.length === 0 ? (
          <div className={styles.emptyState}>No work projects yet</div>
        ) : (
          workProjects.map((project, index) => (
            <Fragment key={project.id}>
              <ProjectShowcase
                project={project}
                index={index}
                onOpenViewer={(media, idx) =>
                  setViewerState({ media, initialIndex: idx })
                }
              />
              {index < workProjects.length - 1 && (
                <div className={styles.separator} aria-hidden="true" />
              )}
            </Fragment>
          ))
        )}
      </section>

      {/* ── Fullscreen viewer (conditional) ── */}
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

export default WorkPage;
