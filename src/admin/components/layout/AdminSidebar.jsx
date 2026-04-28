import { NavLink } from 'react-router-dom';
import styles from './AdminSidebar.module.css';

const NAV_ITEMS = [
  { to: '/admin/dashboard',   label: 'Dashboard' },
  { to: '/admin/profile',     label: 'Profile' },
  { to: '/admin/projects',    label: 'Projects' },
  { to: '/admin/work-media',  label: 'Work Media' },
  { to: '/admin/experience',  label: 'Experience' },
  { to: '/admin/gallery',     label: 'Gallery' },
  { to: '/admin/tech-stack',  label: 'Tech Stack' },
  { to: '/admin/footer',      label: 'Footer' },
  { to: '/admin/contact',     label: 'Contact Messages' },
  { to: '/admin/settings',    label: 'Settings' },
];

export default function AdminSidebar() {
  return (
    <aside className={styles.sidebar} aria-label="Admin navigation">
      <div className={styles.brand}>
        <span className={styles.brandText}>CMS Admin</span>
      </div>
      <nav>
        <ul className={styles.navList} role="list">
          {NAV_ITEMS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ''}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
