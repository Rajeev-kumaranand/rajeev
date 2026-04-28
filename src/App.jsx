import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer/Footer';
import ConnectModal from './components/ui/ConnectModal/ConnectModal';
import HomePage from './pages/HomePage';
import WorkPage from './pages/WorkPage';
import ExperiencePage from './pages/ExperiencePage';
import GalleryPage from './pages/GalleryPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import PortfolioProjectDetailPage from './pages/PortfolioProjectDetailPage';
import AboutPage from './pages/AboutPage';

// ── Admin panel ───────────────────────────────────────────────
import AdminLayout    from './admin/components/layout/AdminLayout';
import ProtectedRoute from './admin/components/layout/ProtectedRoute';
import LoginPage      from './admin/pages/LoginPage';
import DashboardPage  from './admin/pages/DashboardPage';
import ProfilePage    from './admin/pages/ProfilePage';
import ProjectsPage   from './admin/pages/ProjectsPage';
import WorkMediaPage  from './admin/pages/WorkMediaPage';
import AdminExperiencePage from './admin/pages/ExperiencePage';
import AdminGalleryPage    from './admin/pages/GalleryPage';
import TechStackPage  from './admin/pages/TechStackPage';
import FooterPage     from './admin/pages/FooterPage';
import ContactPage    from './admin/pages/ContactPage';
import SettingsPage   from './admin/pages/SettingsPage';
import ScrollToTop from './components/sections/ScrollToTop';

export const SECTION_IDS = [
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'quick-access',
  'contact',
];

function App() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      {/* Skip navigation — first focusable element per WCAG 2.4.1 */}
      <a href="#main-content" className="skip-nav">
        Skip to main content
      </a>
      <ScrollToTop />

      <Routes>
        {/* ── Admin routes (no portfolio Navbar/Footer) ── */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard"  element={<DashboardPage />} />
            <Route path="/admin/profile"    element={<ProfilePage />} />
            <Route path="/admin/projects"   element={<ProjectsPage />} />
            <Route path="/admin/work-media" element={<WorkMediaPage />} />
            <Route path="/admin/experience" element={<AdminExperiencePage />} />
            <Route path="/admin/gallery"    element={<AdminGalleryPage />} />
            <Route path="/admin/tech-stack" element={<TechStackPage />} />
            <Route path="/admin/footer"     element={<FooterPage />} />
            <Route path="/admin/contact"    element={<ContactPage />} />
            <Route path="/admin/settings"   element={<SettingsPage />} />
            <Route path="/admin"            element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Route>

        {/* ── Public portfolio routes ── */}
        <Route
          path="*"
          element={
            <>
              <Navbar onConnectClick={() => setModalOpen(true)} />
              <main id="main-content">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/work" element={<WorkPage />} />
                  {/* <Route path="/experience" element={<ExperiencePage />} /> */}
                  {/* <Route path="/gallery" element={<GalleryPage />} /> */}
                  <Route path="/work/:slug" element={<ProjectDetailPage />} />
                  <Route path="/projects/:id" element={<PortfolioProjectDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer onConnectClick={() => setModalOpen(true)} />
              <ConnectModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
            </>
          }
        />
      </Routes>
    </>
  );
}

export default App;
