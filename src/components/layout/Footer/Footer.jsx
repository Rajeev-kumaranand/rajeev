import useFooterData from '../../../hooks/useFooterData';
import NeonWaveCanvas from '../NeonWaveCanvas/NeonWaveCanvas';
import CTA_Block from '../CTA_Block/CTA_Block';
import NavGroup from '../NavGroup/NavGroup';
import SocialRow from '../SocialRow/SocialRow';
import SignatureBlock from '../SignatureBlock/SignatureBlock';
import LegalBar from '../LegalBar/LegalBar';
import OpenToWorkBadge from '../OpenToWorkBadge/OpenToWorkBadge';
import styles from './Footer.module.css';

/**
 * Footer — orchestrator component.
 * Renders the full-width premium footer on every page via App.jsx.
 * Fetches footer content from GET /api/footer on mount; falls back to
 * static footerData.js if the request fails. No visible loading state —
 * renders immediately with static data, then silently updates on success.
 *
 * @param {{ onConnectClick: () => void }} props
 */
function Footer({ onConnectClick }) {
  const { data: footerData } = useFooterData();

  return (
    <footer className={styles.footer}>
      {/* Animated neon wave background — absolutely positioned, z-index 0 */}
      <NeonWaveCanvas />

      {/* Main content layer — z-index 1 */}
      <div className={styles.content}>
        {/* CTA block — badge renders inside ctaArea on mobile via CSS position:static */}
        <div className={styles.ctaArea}>
          {footerData.badge.enabled && (
            <OpenToWorkBadge badge={footerData.badge} />
          )}
          <CTA_Block
            cta={footerData.cta}
            onConnectClick={onConnectClick}
          />
        </div>

        {/* Navigation groups */}
        <div className={styles.navArea}>
          {footerData.navGroups.map((group, i) => (
            <NavGroup
              key={group.title}
              {...group}
              index={i}
            />
          ))}
        </div>

        {/* Personal signature */}
        <div className={styles.sigArea}>
          <SignatureBlock signature={footerData.signature} />
        </div>

        {/* Social icon row */}
        <div className={styles.socialArea}>
          <SocialRow links={footerData.socialLinks} />
        </div>

        {/* Legal bar — full width, bottom */}
        <div className={styles.legalArea}>
          <LegalBar
            name={footerData.signature.name}
            legalLinks={footerData.legalLinks}
          />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
