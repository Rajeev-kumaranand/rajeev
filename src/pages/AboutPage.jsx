import InnerPageHero from '../components/ui/InnerPageHero/InnerPageHero';
import EnhancedAbout from '../components/sections/EnhancedAbout/EnhancedAbout';
import Experience from '../components/sections/Experience/Experience';
import TechStack from '../components/sections/TechStack/TechStack';
import useProfileData from '../hooks/useProfileData';
import useTechStackData from '../hooks/useTechStackData';
import styles from './AboutPage.module.css';

/**
 * Static profile fields that are not stored in the database profile table.
 * These are merged with the API profile response at render time.
 */
const STATIC_PROFILE_FIELDS = {
  linkedin:        'https://linkedin.com/in/rajeev-kumaranand',
  profileImageAlt: 'Portrait photo of Rajeev Anand, Full Stack Developer',
  philosophy:
    'I approach every project with a focus on clean architecture, readable code, and user-first thinking. I follow SOLID principles and prefer modular, maintainable systems over clever shortcuts.',
  activeSince: '2023',
  contactAriaLabels: {
    email:    'Send email to Rajeev Anand',
    github:   'Visit Rajeev Anand on GitHub',
    linkedin: 'Visit Rajeev Anand on LinkedIn',
  },
};

function AboutPage() {
  const { data: profile, loading: profileLoading } = useProfileData();
  const { data: techStack, loading: techLoading }  = useTechStackData();

  // Merge API profile data with static fields that are not in the DB.
  // profile.photo comes from the API; fall back to the static asset if not set.
  const profileData = {
    ...STATIC_PROFILE_FIELDS,
    name:         profile.name,
    title:        profile.role,
    location:     profile.location,
    email:        profile.email,
    github:       profile.github,
    bio:          profile.bio,
    profileImage: profile.photo || '/assets/images/Profile_Photo.jpg',
  };

  return (
    <div>
      <InnerPageHero pageKey="about" />

      {/* Profile section — non-blocking loading indicator */}
      <div className={styles.sectionWrapper}>
        {profileLoading && (
          <div className={styles.loadingBar} aria-label="Loading profile data" role="status">
            <span className={styles.loadingDot} aria-hidden="true" />
            <span className={styles.loadingDot} aria-hidden="true" />
            <span className={styles.loadingDot} aria-hidden="true" />
          </div>
        )}
        <EnhancedAbout data={profileData} />
      </div>

      <Experience />

      {/* Tech stack section — non-blocking loading indicator */}
      <div className={styles.sectionWrapper}>
        {techLoading && (
          <div className={styles.loadingBar} aria-label="Loading tech stack data" role="status">
            <span className={styles.loadingDot} aria-hidden="true" />
            <span className={styles.loadingDot} aria-hidden="true" />
            <span className={styles.loadingDot} aria-hidden="true" />
          </div>
        )}
        <TechStack groups={techStack} />
      </div>
    </div>
  );
}

export default AboutPage;
