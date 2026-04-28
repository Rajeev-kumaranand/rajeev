import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  projectsApi,
  workProjectsApi,
  experienceApi,
  galleryApi,
  techStackApi,
  contactApi,
} from '../services/api';
import styles from './DashboardPage.module.css';

const MODULES = [
  { to: '/admin/profile',    label: 'Profile',          desc: 'Edit personal info, bio, hero content',    countKey: null },
  { to: '/admin/projects',   label: 'Projects',         desc: 'Manage personal / side projects',          countKey: 'projects' },
  { to: '/admin/work-media', label: 'Work Media',       desc: 'Manage work project media items',          countKey: 'workProjects' },
  { to: '/admin/experience', label: 'Experience',       desc: 'Manage professional experience timeline',  countKey: 'experience' },
  { to: '/admin/gallery',    label: 'Gallery',          desc: 'Manage gallery images and videos',         countKey: 'gallery' },
  { to: '/admin/tech-stack', label: 'Tech Stack',       desc: 'Manage tech stack groups and items',       countKey: 'techStack' },
  { to: '/admin/footer',     label: 'Footer',           desc: 'Manage footer links and content',          countKey: null },
  { to: '/admin/contact',    label: 'Contact Messages', desc: 'View and delete contact form submissions', countKey: 'contact' },
  { to: '/admin/settings',   label: 'Settings',         desc: 'Admin account settings',                   countKey: null },
];

export default function DashboardPage() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    Promise.allSettled([
      projectsApi.list(),
      workProjectsApi.list(),
      experienceApi.list(),
      galleryApi.list(),
      techStackApi.list(),
      contactApi.list(),
    ]).then(([projects, workProjects, experience, gallery, techStack, contact]) => {
      setCounts({
        projects:    projects.status    === 'fulfilled' ? (projects.value?.length    ?? '—') : '—',
        workProjects: workProjects.status === 'fulfilled' ? (workProjects.value?.length ?? '—') : '—',
        experience:  experience.status  === 'fulfilled' ? (experience.value?.length  ?? '—') : '—',
        gallery:     gallery.status     === 'fulfilled' ? (gallery.value?.length     ?? '—') : '—',
        techStack:   techStack.status   === 'fulfilled' ? (techStack.value?.length   ?? '—') : '—',
        contact:     contact.status     === 'fulfilled' ? (contact.value?.length     ?? '—') : '—',
      });
    });
  }, []);

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          {admin && (
            <p className={styles.welcome}>
              Welcome back, <strong>{admin.username}</strong>
            </p>
          )}
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} type="button">
          Logout
        </button>
      </div>

      <div className={styles.grid}>
        {MODULES.map(({ to, label, desc, countKey }) => (
          <button
            key={to}
            className={styles.card}
            onClick={() => navigate(to)}
            type="button"
          >
            <h2 className={styles.cardTitle}>{label}</h2>
            <p className={styles.cardDesc}>{desc}</p>
            {countKey !== null && (
              <span className={styles.cardCount}>
                {counts[countKey] !== undefined ? counts[countKey] : '—'}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
