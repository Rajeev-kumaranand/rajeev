import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, GitBranch  , Send, X, ExternalLink } from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa';
import apiClient from '../../../api/client';
import useProfileData from '../../../hooks/useProfileData';
import styles from './ConnectModal.module.css';

// ── Framer Motion variants ──────────────────────────────────
const overlayVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit:    { opacity: 0, transition: { duration: 0.2 } },
};

const panelVariants = {
  hidden:  { opacity: 0, y: 40, scale: 0.97 },
  visible: { opacity: 1, y: 0,  scale: 1,    transition: { duration: 0.35, ease: 'easeOut' } },
  exit:    { opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.2 } },
};

const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

// ── Quick-select inquiry chips ──────────────────────────────
const INQUIRY_CHIPS = [
  'Website Project',
  'Full Stack App',
  'Collaboration',
  'Freelance Inquiry',
];

// ── Contact option cards ────────────────────────────────────
function ContactCard({ icon, label, value, href, color, external }) {
  return (
    <motion.a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={styles.contactCard}
      style={{ '--card-glow': color }}
      whileHover={{ y: -3, boxShadow: `0 8px 32px ${color}` }}
      transition={{ duration: 0.2 }}
      aria-label={label}
      variants={fadeUp}
    >
      <span className={styles.contactCardIcon} style={{ color }}>
        {icon}
      </span>
      <span className={styles.contactCardText}>
        <span className={styles.contactCardLabel}>{label}</span>
        <span className={styles.contactCardValue}>{value}</span>
      </span>
      <ExternalLink size={13} className={styles.contactCardArrow} aria-hidden="true" />
    </motion.a>
  );
}

// ── Main modal ──────────────────────────────────────────────
function ConnectModal({ isOpen, onClose }) {
  const { data: profile } = useProfileData();

  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [message, setMessage] = useState('');
  const [selectedChip, setSelectedChip] = useState(null);
  const [errors,  setErrors]  = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus,  setSubmitStatus]  = useState(null); // 'success' | 'error' | null
  const [submitMessage, setSubmitMessage] = useState('');

  const firstInputRef = useRef(null);

  // ── Scroll lock ─────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // ── Focus first input on open ────────────────────────────
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => firstInputRef.current?.focus(), 350);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // ── Escape key ───────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // ── Chip selection prefills message ─────────────────────
  function handleChipClick(chip) {
    const next = selectedChip === chip ? null : chip;
    setSelectedChip(next);
    if (next && !message.trim()) {
      setMessage(`I'm interested in a ${next.toLowerCase()}.`);
      clearError('message');
    }
  }

  // ── Validation ───────────────────────────────────────────
  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function validateForm() {
    const errs = {};
    if (!name.trim())              errs.name    = 'Name is required';
    if (!email.trim())             errs.email   = 'Email is required';
    else if (!isValidEmail(email)) errs.email   = 'Enter a valid email address';
    if (!message.trim())           errs.message = 'Message is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function clearError(field) {
    if (errors[field]) setErrors(prev => { const u = { ...prev }; delete u[field]; return u; });
  }

  // ── Submit ───────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitMessage('');

    try {
      await apiClient.post('/contact', {
        name,
        email,
        subject: selectedChip ?? undefined,
        message,
      });
      setSubmitStatus('success');
      setSubmitMessage("Thanks for reaching out! I'll get back to you soon.");
      setName(''); setEmail(''); setMessage('');
      setSelectedChip(null); setErrors({});
    } catch {
      setSubmitStatus('error');
      setSubmitMessage('Something went wrong. Please try again or email me directly.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Contact cards data ───────────────────────────────────
  const contactCards = [
    profile?.email && {
      icon:  <Mail size={18} />,
      label: 'Email Me',
      value: profile.email,
      href:  `mailto:${profile.email}`,
      color: 'rgba(6, 182, 212, 0.8)',
    },
    profile?.github && {
      icon:     <GitBranch   size={18} />,
      label:    'GitHub',
      value:    profile.github.replace('https://github.com/', '@'),
      href:     profile.github,
      color:    'rgba(139, 92, 246, 0.8)',
      external: true,
    },
    profile?.linkedin && {
      icon:     <FaLinkedin size={18} />,
      label:    'LinkedIn',
      value:    profile.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, ''),
      href:     profile.linkedin,
      color:    'rgba(59, 130, 246, 0.8)',
      external: true,
    },
  ].filter(Boolean);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Contact panel"
        >
          <motion.div
            className={styles.panel}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Close ── */}
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>

            <div className={styles.inner}>
              {/* ── Left column ── */}
              <motion.div
                className={styles.left}
                variants={stagger}
                initial="hidden"
                animate="visible"
              >
                {/* Header */}
                <motion.div className={styles.header} variants={fadeUp}>
                  <p className={styles.eyebrow}>Let's work together</p>
                  <h2 className={styles.heading}>Reach Out</h2>
                  <p className={styles.subtext}>
                    Have a project idea or just want to say hi? Drop me a message.
                  </p>
                </motion.div>

                {/* Conversation bubbles */}
                <motion.div className={styles.bubbles} variants={fadeUp} aria-hidden="true">
                  <div className={`${styles.bubble} ${styles.bubbleUser}`}>
                    Hey, I have a project idea! 💡
                  </div>
                  <div className={`${styles.bubble} ${styles.bubbleReply}`}>
                    Sounds great — tell me more&nbsp;👇
                  </div>
                </motion.div>

                {/* Divider */}
                <motion.div className={styles.divider} variants={fadeUp} aria-hidden="true" />

                {/* Contact cards */}
                {contactCards.length > 0 && (
                  <motion.div className={styles.contactCards} variants={stagger}>
                    {contactCards.map((card) => (
                      <ContactCard key={card.label} {...card} />
                    ))}
                  </motion.div>
                )}
              </motion.div>

              {/* ── Right column — form ── */}
              <motion.div
                className={styles.right}
                variants={stagger}
                initial="hidden"
                animate="visible"
              >
                {/* Status banner */}
                <AnimatePresence>
                  {submitStatus && (
                    <motion.div
                      className={submitStatus === 'success' ? styles.successBanner : styles.errorBanner}
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {submitMessage}
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  {/* Quick-select chips */}
                  <motion.div className={styles.chipsRow} variants={fadeUp}>
                    {INQUIRY_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className={`${styles.chip} ${selectedChip === chip ? styles.chipActive : ''}`}
                        onClick={() => handleChipClick(chip)}
                        aria-pressed={selectedChip === chip}
                      >
                        {chip}
                      </button>
                    ))}
                  </motion.div>

                  {/* Name */}
                  <motion.div className={styles.field} variants={fadeUp}>
                    <label className={styles.label} htmlFor="cm-name">Name</label>
                    <input
                      id="cm-name"
                      ref={firstInputRef}
                      type="text"
                      className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                      value={name}
                      onChange={(e) => { setName(e.target.value); clearError('name'); }}
                      placeholder="Your name"
                      autoComplete="name"
                    />
                    {errors.name && <span className={styles.fieldError} role="alert">{errors.name}</span>}
                  </motion.div>

                  {/* Email */}
                  <motion.div className={styles.field} variants={fadeUp}>
                    <label className={styles.label} htmlFor="cm-email">Email</label>
                    <input
                      id="cm-email"
                      type="email"
                      className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    {errors.email && <span className={styles.fieldError} role="alert">{errors.email}</span>}
                  </motion.div>

                  {/* Message */}
                  <motion.div className={styles.field} variants={fadeUp}>
                    <label className={styles.label} htmlFor="cm-message">Message</label>
                    <textarea
                      id="cm-message"
                      className={`${styles.textarea} ${errors.message ? styles.inputError : ''}`}
                      value={message}
                      onChange={(e) => { setMessage(e.target.value); clearError('message'); }}
                      placeholder="Tell me about your project or idea…"
                      rows={4}
                    />
                    {errors.message && <span className={styles.fieldError} role="alert">{errors.message}</span>}
                  </motion.div>

                  {/* Submit */}
                  <motion.button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isSubmitting}
                    variants={fadeUp}
                    whileHover={!isSubmitting ? { scale: 1.02, y: -2 } : {}}
                    whileTap={!isSubmitting  ? { scale: 0.98 }         : {}}
                  >
                    <Send size={16} aria-hidden="true" />
                    {isSubmitting ? 'Sending…' : 'Send Message'}
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ConnectModal;
