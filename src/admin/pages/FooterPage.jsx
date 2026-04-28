import { useState, useEffect } from 'react';
import { footerApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import styles from './FooterPage.module.css';

// ── Default / empty shapes ────────────────────────────────────────────────────

const DEFAULT_CTA = { heading: '', subline: '', buttonLabel: '' };
const DEFAULT_SIGNATURE = { name: '', role: '', tagline: '' };
const DEFAULT_BADGE = { enabled: false, label: '', sublabel: '' };

function emptyNavGroup() {
  return { title: '', links: [] };
}

function emptyNavLink() {
  return { label: '', href: '', external: false };
}

function emptySocialLink() {
  return { label: '', href: '', icon: '' };
}

function emptyLegalLink() {
  return { label: '', href: '' };
}

// ── Section IDs ───────────────────────────────────────────────────────────────

const SECTIONS = ['cta', 'signature', 'badge', 'socialLinks', 'navGroups', 'legalLinks'];

const SECTION_LABELS = {
  cta:        'CTA',
  signature:  'Signature',
  badge:      'Badge',
  socialLinks: 'Social Links',
  navGroups:  'Nav Groups',
  legalLinks: 'Legal Links',
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function FooterPage() {
  const [loading, setLoading]         = useState(true);
  const [activeSection, setActiveSection] = useState('cta');

  // Section-level form state
  const [cta, setCta]                 = useState(DEFAULT_CTA);
  const [signature, setSignature]     = useState(DEFAULT_SIGNATURE);
  const [badge, setBadge]             = useState(DEFAULT_BADGE);
  const [socialLinks, setSocialLinks] = useState([]);
  const [navGroups, setNavGroups]     = useState([]);
  const [legalLinks, setLegalLinks]   = useState([]);

  // Per-section saving state
  const [saving, setSaving]           = useState({});

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  // ── Load on mount ─────────────────────────────────────────────────────────

  useEffect(() => {
    footerApi.get()
      .then(data => {
        if (!data) return;
        setCta(data.cta           ?? DEFAULT_CTA);
        setSignature(data.signature ?? DEFAULT_SIGNATURE);
        setBadge(data.badge       ?? DEFAULT_BADGE);
        setSocialLinks(data.socialLinks ?? []);
        setNavGroups(data.navGroups   ?? []);
        setLegalLinks(data.legalLinks  ?? []);
      })
      .catch(err => showError(err.message || 'Failed to load footer data.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Generic save helper ───────────────────────────────────────────────────

  async function saveSection(sectionKey, payload) {
    setSaving(prev => ({ ...prev, [sectionKey]: true }));
    clearNotification();
    try {
      await footerApi.update({ [sectionKey]: payload });
      showSuccess(`${SECTION_LABELS[sectionKey]} saved successfully.`);
    } catch (err) {
      showError(err.message || `Failed to save ${SECTION_LABELS[sectionKey]}.`);
    } finally {
      setSaving(prev => ({ ...prev, [sectionKey]: false }));
    }
  }

  // ── CTA handlers ──────────────────────────────────────────────────────────

  function handleCtaChange(e) {
    const { name, value } = e.target;
    setCta(prev => ({ ...prev, [name]: value }));
  }

  function handleCtaSave(e) {
    e.preventDefault();
    saveSection('cta', cta);
  }

  // ── Signature handlers ────────────────────────────────────────────────────

  function handleSignatureChange(e) {
    const { name, value } = e.target;
    setSignature(prev => ({ ...prev, [name]: value }));
  }

  function handleSignatureSave(e) {
    e.preventDefault();
    saveSection('signature', signature);
  }

  // ── Badge handlers ────────────────────────────────────────────────────────

  function handleBadgeChange(e) {
    const { name, value, type, checked } = e.target;
    setBadge(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleBadgeSave(e) {
    e.preventDefault();
    saveSection('badge', badge);
  }

  // ── Social Links handlers ─────────────────────────────────────────────────

  function handleSocialChange(index, e) {
    const { name, value } = e.target;
    setSocialLinks(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [name]: value };
      return next;
    });
  }

  function handleAddSocial() {
    setSocialLinks(prev => [...prev, emptySocialLink()]);
  }

  function handleRemoveSocial(index) {
    setSocialLinks(prev => prev.filter((_, i) => i !== index));
  }

  function handleSocialSave(e) {
    e.preventDefault();
    saveSection('socialLinks', socialLinks);
  }

  // ── Nav Groups handlers ───────────────────────────────────────────────────

  function handleNavGroupTitleChange(gIdx, e) {
    const { value } = e.target;
    setNavGroups(prev => {
      const next = [...prev];
      next[gIdx] = { ...next[gIdx], title: value };
      return next;
    });
  }

  function handleNavLinkChange(gIdx, lIdx, e) {
    const { name, value, type, checked } = e.target;
    setNavGroups(prev => {
      const next = [...prev];
      const links = [...(next[gIdx].links ?? [])];
      links[lIdx] = { ...links[lIdx], [name]: type === 'checkbox' ? checked : value };
      next[gIdx] = { ...next[gIdx], links };
      return next;
    });
  }

  function handleAddNavGroup() {
    setNavGroups(prev => [...prev, emptyNavGroup()]);
  }

  function handleRemoveNavGroup(gIdx) {
    setNavGroups(prev => prev.filter((_, i) => i !== gIdx));
  }

  function handleAddNavLink(gIdx) {
    setNavGroups(prev => {
      const next = [...prev];
      next[gIdx] = { ...next[gIdx], links: [...(next[gIdx].links ?? []), emptyNavLink()] };
      return next;
    });
  }

  function handleRemoveNavLink(gIdx, lIdx) {
    setNavGroups(prev => {
      const next = [...prev];
      next[gIdx] = {
        ...next[gIdx],
        links: (next[gIdx].links ?? []).filter((_, i) => i !== lIdx),
      };
      return next;
    });
  }

  function handleNavGroupsSave(e) {
    e.preventDefault();
    saveSection('navGroups', navGroups);
  }

  // ── Legal Links handlers ──────────────────────────────────────────────────

  function handleLegalChange(index, e) {
    const { name, value } = e.target;
    setLegalLinks(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [name]: value };
      return next;
    });
  }

  function handleAddLegal() {
    setLegalLinks(prev => [...prev, emptyLegalLink()]);
  }

  function handleRemoveLegal(index) {
    setLegalLinks(prev => prev.filter((_, i) => i !== index));
  }

  function handleLegalSave(e) {
    e.preventDefault();
    saveSection('legalLinks', legalLinks);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className={styles.page}>
        <LoadingSpinner label="Loading footer data…" />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onDismiss={clearNotification}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Footer Manager</h1>
          <p className={styles.subtitle}>
            Edit footer content: CTA, navigation groups, social links, signature, badge, and legal links.
          </p>
        </div>
      </div>

      {/* ── Tab nav ─────────────────────────────────────────────────────── */}
      <nav className={styles.tabs} aria-label="Footer sections">
        {SECTIONS.map(sec => (
          <button
            key={sec}
            type="button"
            className={`${styles.tab} ${activeSection === sec ? styles.tabActive : ''}`}
            onClick={() => setActiveSection(sec)}
            aria-current={activeSection === sec ? 'page' : undefined}
          >
            {SECTION_LABELS[sec]}
          </button>
        ))}
      </nav>

      {/* ── Section panels ──────────────────────────────────────────────── */}
      <div className={styles.sectionPanel}>

        {/* ── CTA ─────────────────────────────────────────────────────── */}
        {activeSection === 'cta' && (
          <form className={styles.form} onSubmit={handleCtaSave} noValidate>
            <h2 className={styles.sectionTitle}>CTA Section</h2>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="cta-heading">Heading</label>
              <input
                id="cta-heading"
                name="heading"
                type="text"
                className={styles.input}
                value={cta.heading}
                onChange={handleCtaChange}
                autoComplete="off"
                placeholder="e.g. Let's work together"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="cta-subline">Subline</label>
              <input
                id="cta-subline"
                name="subline"
                type="text"
                className={styles.input}
                value={cta.subline}
                onChange={handleCtaChange}
                autoComplete="off"
                placeholder="e.g. Open to new opportunities"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="cta-buttonLabel">Button Label</label>
              <input
                id="cta-buttonLabel"
                name="buttonLabel"
                type="text"
                className={styles.input}
                value={cta.buttonLabel}
                onChange={handleCtaChange}
                autoComplete="off"
                placeholder="e.g. Get in touch"
              />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.cta}
              >
                {saving.cta ? 'Saving…' : 'Save CTA'}
              </button>
            </div>
          </form>
        )}

        {/* ── Signature ───────────────────────────────────────────────── */}
        {activeSection === 'signature' && (
          <form className={styles.form} onSubmit={handleSignatureSave} noValidate>
            <h2 className={styles.sectionTitle}>Signature</h2>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="sig-name">Name</label>
              <input
                id="sig-name"
                name="name"
                type="text"
                className={styles.input}
                value={signature.name}
                onChange={handleSignatureChange}
                autoComplete="off"
                placeholder="e.g. John Doe"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="sig-role">Role</label>
              <input
                id="sig-role"
                name="role"
                type="text"
                className={styles.input}
                value={signature.role}
                onChange={handleSignatureChange}
                autoComplete="off"
                placeholder="e.g. Full-Stack Developer"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="sig-tagline">Tagline</label>
              <input
                id="sig-tagline"
                name="tagline"
                type="text"
                className={styles.input}
                value={signature.tagline}
                onChange={handleSignatureChange}
                autoComplete="off"
                placeholder="e.g. Building things that matter"
              />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.signature}
              >
                {saving.signature ? 'Saving…' : 'Save Signature'}
              </button>
            </div>
          </form>
        )}

        {/* ── Badge ───────────────────────────────────────────────────── */}
        {activeSection === 'badge' && (
          <form className={styles.form} onSubmit={handleBadgeSave} noValidate>
            <h2 className={styles.sectionTitle}>Badge</h2>

            <div className={`${styles.field} ${styles.fieldRow}`}>
              <label className={styles.checkboxLabel} htmlFor="badge-enabled">
                <input
                  id="badge-enabled"
                  name="enabled"
                  type="checkbox"
                  className={styles.checkbox}
                  checked={badge.enabled}
                  onChange={handleBadgeChange}
                />
                Enabled
              </label>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="badge-label">Label</label>
              <input
                id="badge-label"
                name="label"
                type="text"
                className={styles.input}
                value={badge.label}
                onChange={handleBadgeChange}
                autoComplete="off"
                placeholder="e.g. Available for hire"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="badge-sublabel">Sublabel</label>
              <input
                id="badge-sublabel"
                name="sublabel"
                type="text"
                className={styles.input}
                value={badge.sublabel}
                onChange={handleBadgeChange}
                autoComplete="off"
                placeholder="e.g. Open to remote roles"
              />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.badge}
              >
                {saving.badge ? 'Saving…' : 'Save Badge'}
              </button>
            </div>
          </form>
        )}

        {/* ── Social Links ─────────────────────────────────────────────── */}
        {activeSection === 'socialLinks' && (
          <form className={styles.form} onSubmit={handleSocialSave} noValidate>
            <div className={styles.listHeader}>
              <h2 className={styles.sectionTitle}>Social Links</h2>
              <button
                type="button"
                className={styles.addRowBtn}
                onClick={handleAddSocial}
              >
                + Add Link
              </button>
            </div>

            {socialLinks.length === 0 && (
              <p className={styles.emptyHint}>No social links yet. Click &quot;+ Add Link&quot; to add one.</p>
            )}

            <div className={styles.listEntries}>
              {socialLinks.map((link, idx) => (
                <div key={idx} className={styles.listEntry}>
                  <div className={styles.entryFields}>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`social-label-${idx}`}>Label</label>
                      <input
                        id={`social-label-${idx}`}
                        name="label"
                        type="text"
                        className={styles.input}
                        value={link.label}
                        onChange={e => handleSocialChange(idx, e)}
                        autoComplete="off"
                        placeholder="e.g. GitHub"
                      />
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`social-href-${idx}`}>URL</label>
                      <input
                        id={`social-href-${idx}`}
                        name="href"
                        type="text"
                        className={styles.input}
                        value={link.href}
                        onChange={e => handleSocialChange(idx, e)}
                        autoComplete="off"
                        placeholder="https://github.com/…"
                      />
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`social-icon-${idx}`}>Icon</label>
                      <input
                        id={`social-icon-${idx}`}
                        name="icon"
                        type="text"
                        className={styles.input}
                        value={link.icon}
                        onChange={e => handleSocialChange(idx, e)}
                        autoComplete="off"
                        placeholder="e.g. github, linkedin, twitter"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => handleRemoveSocial(idx)}
                    aria-label={`Remove social link ${link.label || idx + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.socialLinks}
              >
                {saving.socialLinks ? 'Saving…' : 'Save Social Links'}
              </button>
            </div>
          </form>
        )}

        {/* ── Nav Groups ───────────────────────────────────────────────── */}
        {activeSection === 'navGroups' && (
          <form className={styles.form} onSubmit={handleNavGroupsSave} noValidate>
            <div className={styles.listHeader}>
              <h2 className={styles.sectionTitle}>Navigation Groups</h2>
              <button
                type="button"
                className={styles.addRowBtn}
                onClick={handleAddNavGroup}
              >
                + Add Group
              </button>
            </div>

            {navGroups.length === 0 && (
              <p className={styles.emptyHint}>No nav groups yet. Click &quot;+ Add Group&quot; to add one.</p>
            )}

            <div className={styles.listEntries}>
              {navGroups.map((group, gIdx) => (
                <div key={gIdx} className={styles.navGroup}>
                  {/* Group header */}
                  <div className={styles.navGroupHeader}>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`navgroup-title-${gIdx}`}>
                        Group Title
                      </label>
                      <input
                        id={`navgroup-title-${gIdx}`}
                        type="text"
                        className={styles.input}
                        value={group.title}
                        onChange={e => handleNavGroupTitleChange(gIdx, e)}
                        autoComplete="off"
                        placeholder="e.g. Navigation, Connect"
                      />
                    </div>
                    <button
                      type="button"
                      className={styles.removeGroupBtn}
                      onClick={() => handleRemoveNavGroup(gIdx)}
                      aria-label={`Remove nav group ${group.title || gIdx + 1}`}
                    >
                      Remove Group
                    </button>
                  </div>

                  {/* Links within group */}
                  <div className={styles.navLinks}>
                    <div className={styles.navLinksHeader}>
                      <span className={styles.navLinksLabel}>Links</span>
                      <button
                        type="button"
                        className={styles.addLinkBtn}
                        onClick={() => handleAddNavLink(gIdx)}
                      >
                        + Add Link
                      </button>
                    </div>

                    {(group.links ?? []).length === 0 && (
                      <p className={styles.emptyHint}>No links in this group yet.</p>
                    )}

                    {(group.links ?? []).map((link, lIdx) => (
                      <div key={lIdx} className={styles.navLinkEntry}>
                        <div className={styles.navLinkFields}>
                          <div className={styles.field}>
                            <label className={styles.label} htmlFor={`navlink-label-${gIdx}-${lIdx}`}>
                              Label
                            </label>
                            <input
                              id={`navlink-label-${gIdx}-${lIdx}`}
                              name="label"
                              type="text"
                              className={styles.input}
                              value={link.label}
                              onChange={e => handleNavLinkChange(gIdx, lIdx, e)}
                              autoComplete="off"
                              placeholder="e.g. Home"
                            />
                          </div>
                          <div className={styles.field}>
                            <label className={styles.label} htmlFor={`navlink-href-${gIdx}-${lIdx}`}>
                              URL
                            </label>
                            <input
                              id={`navlink-href-${gIdx}-${lIdx}`}
                              name="href"
                              type="text"
                              className={styles.input}
                              value={link.href}
                              onChange={e => handleNavLinkChange(gIdx, lIdx, e)}
                              autoComplete="off"
                              placeholder="e.g. /#home or https://…"
                            />
                          </div>
                          <div className={`${styles.field} ${styles.fieldRow}`}>
                            <label className={styles.checkboxLabel} htmlFor={`navlink-external-${gIdx}-${lIdx}`}>
                              <input
                                id={`navlink-external-${gIdx}-${lIdx}`}
                                name="external"
                                type="checkbox"
                                className={styles.checkbox}
                                checked={link.external ?? false}
                                onChange={e => handleNavLinkChange(gIdx, lIdx, e)}
                              />
                              Opens in new tab
                            </label>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => handleRemoveNavLink(gIdx, lIdx)}
                          aria-label={`Remove link ${link.label || lIdx + 1} from group ${group.title || gIdx + 1}`}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.navGroups}
              >
                {saving.navGroups ? 'Saving…' : 'Save Nav Groups'}
              </button>
            </div>
          </form>
        )}

        {/* ── Legal Links ──────────────────────────────────────────────── */}
        {activeSection === 'legalLinks' && (
          <form className={styles.form} onSubmit={handleLegalSave} noValidate>
            <div className={styles.listHeader}>
              <h2 className={styles.sectionTitle}>Legal Links</h2>
              <button
                type="button"
                className={styles.addRowBtn}
                onClick={handleAddLegal}
              >
                + Add Link
              </button>
            </div>

            {legalLinks.length === 0 && (
              <p className={styles.emptyHint}>No legal links yet. Click &quot;+ Add Link&quot; to add one.</p>
            )}

            <div className={styles.listEntries}>
              {legalLinks.map((link, idx) => (
                <div key={idx} className={styles.listEntry}>
                  <div className={styles.entryFields}>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`legal-label-${idx}`}>Label</label>
                      <input
                        id={`legal-label-${idx}`}
                        name="label"
                        type="text"
                        className={styles.input}
                        value={link.label}
                        onChange={e => handleLegalChange(idx, e)}
                        autoComplete="off"
                        placeholder="e.g. Privacy Policy"
                      />
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`legal-href-${idx}`}>URL</label>
                      <input
                        id={`legal-href-${idx}`}
                        name="href"
                        type="text"
                        className={styles.input}
                        value={link.href}
                        onChange={e => handleLegalChange(idx, e)}
                        autoComplete="off"
                        placeholder="/privacy or https://…"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => handleRemoveLegal(idx)}
                    aria-label={`Remove legal link ${link.label || idx + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                className={styles.saveBtn}
                disabled={saving.legalLinks}
              >
                {saving.legalLinks ? 'Saving…' : 'Save Legal Links'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
