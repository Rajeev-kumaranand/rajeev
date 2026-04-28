import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopBar from './AdminTopBar';
import styles from './AdminLayout.module.css';

/**
 * Shell layout for all protected admin pages.
 * Renders sidebar + top bar + page content via <Outlet />.
 */
export default function AdminLayout() {
  return (
    <div className={styles.shell}>
      <AdminSidebar />
      <div className={styles.main}>
        <AdminTopBar />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
