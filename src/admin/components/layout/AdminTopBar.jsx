import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './AdminTopBar.module.css';

export default function AdminTopBar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <header className={styles.topBar}>
      <div className={styles.left}>
        <span className={styles.pageTitle}>Admin Panel</span>
      </div>
      <div className={styles.right}>
        {admin && (
          <span className={styles.username} aria-label="Logged in as">
            {admin.username}
          </span>
        )}
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          type="button"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
