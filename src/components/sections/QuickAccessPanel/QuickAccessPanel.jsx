import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Link2, FolderOpen, Image, BookOpen, Mail } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import GlassmorphismCard from '../../ui/GlassmorphismCard/GlassmorphismCard';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import useProfileData from '../../../hooks/useProfileData';
import useScrollTo from '../../../hooks/useScrollTo';
import styles from './QuickAccessPanel.module.css';

/* ── Framer Motion variants ── */
const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const tileVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function QuickAccessPanel() {
  const { data: profileData, loading } = useProfileData();
  const scrollTo = useScrollTo();
  const [linksOpen, setLinksOpen] = useState(false);

  const handleResumeClick = () => {
    if (profileData.resume) {
      window.open(profileData.resume, '_blank', 'noopener,noreferrer');
    }
  };

  const handleProjectsClick = () => {
    scrollTo('projects');
  };

  const handleLinksToggle = () => {
    setLinksOpen((prev) => !prev);
  };

  const tiles = [
    {
      id: 'resume',
      label: 'Resume',
      icon: FileText,
      onClick: handleResumeClick,
      ariaLabel: 'Open resume in a new tab',
    },
    {
      id: 'links',
      label: 'Links',
      icon: Link2,
      onClick: handleLinksToggle,
      ariaLabel: 'Toggle social links',
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderOpen,
      onClick: handleProjectsClick,
      ariaLabel: 'Scroll to projects section',
    },
    {
      id: 'gallery',
      label: 'Gallery',
      icon: Image,
      onClick: null,
      ariaLabel: 'Gallery (coming soon)',
    },
    {
      id: 'blog',
      label: 'Blog',
      icon: BookOpen,
      onClick: null,
      ariaLabel: 'Blog (coming soon)',
    },
  ];

  return (
    <section
      id="quick-access"
      aria-labelledby="quick-access-heading"
      className={styles.section}
    >
      <div className={styles.container}>
        <SectionHeader
          id="quick-access-heading"
          title="Quick Access"
          subtitle="Jump to key resources and sections"
        />

        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <motion.div
                key={tile.id}
                variants={tileVariants}
                whileHover={{
                  scale: 1.05,
                  transition: { duration: 0.2 },
                }}
                className={styles.tileWrapper}
              >
                <GlassmorphismCard
                  className={`${styles.tile} ${linksOpen && tile.id === 'links' ? styles.tileActive : ''}`}
                  onClick={tile.onClick || undefined}
                  aria-label={tile.ariaLabel}
                >
                  <div className={styles.tileInner}>
                    <div className={styles.iconWrapper}>
                      <Icon size={28} aria-hidden="true" />
                    </div>
                    <span className={styles.tileLabel}>{tile.label}</span>
                  </div>

                  {/* Inline social list for Links tile */}
                  {tile.id === 'links' && linksOpen && (
                    <div className={styles.socialList} role="list">
                      {profileData.github && (
                        <a
                          href={profileData.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.socialLink}
                          role="listitem"
                          aria-label="GitHub profile"
                          onClick={(e) => e.stopPropagation()}
                        >
                      <FaGithub size={16} aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {profileData.email && (
                        <a
                          href={`mailto:${profileData.email}`}
                          className={styles.socialLink}
                          role="listitem"
                          aria-label={`Email ${profileData.email}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Mail size={16} aria-hidden="true" />
                          <span>Email</span>
                        </a>
                      )}
                    </div>
                  )}
                </GlassmorphismCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export default QuickAccessPanel;
