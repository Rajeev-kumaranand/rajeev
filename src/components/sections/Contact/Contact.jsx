import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

import useProfileData from '../../../hooks/useProfileData';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import styles from './Contact.module.css';

// ── Framer Motion variants ──────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// ── Contact Section ─────────────────────────────────────────
function Contact() {
  const { data: profile, loading } = useProfileData();
  const { email, phone, github } = profile;

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-heading">
      <div className={styles.container}>
        <SectionHeader
          id="contact-heading"
          title="Contact"
          subtitle="Get in touch — I'd love to hear from you"
        />

        <motion.ul
          className={styles.list}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          role="list"
        >
          {/* Email */}
          {email && (
            <motion.li className={styles.item} variants={itemVariants}>
              <motion.a
                href={`mailto:${email}`}
                className={styles.link}
                aria-label={`Send email to ${email}`}
                whileHover={{ scale: 1.04 }}
                transition={{ duration: 0.2 }}
                style={{ '--item-hover-color': 'var(--color-neon-cyan)' }}
              >
                <span className={styles.iconWrapper} aria-hidden="true">
                  <Mail size={22} />
                </span>
                <span className={styles.text}>{email}</span>
              </motion.a>
            </motion.li>
          )}

          {/* Phone */}
          {phone && (
            <motion.li className={styles.item} variants={itemVariants}>
              <motion.a
                href={`tel:${phone}`}
                className={styles.link}
                aria-label={`Call ${phone}`}
                whileHover={{ scale: 1.04 }}
                transition={{ duration: 0.2 }}
                style={{ '--item-hover-color': 'var(--color-neon-purple)' }}
              >
                <span className={styles.iconWrapper} aria-hidden="true">
                  <Phone size={22} />
                </span>
                <span className={styles.text}>{phone}</span>
              </motion.a>
            </motion.li>
          )}

          {/* GitHub */}
          {github && (
            <motion.li className={styles.item} variants={itemVariants}>
              <motion.a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
                aria-label="GitHub profile (opens in new tab)"
                whileHover={{ scale: 1.04 }}
                transition={{ duration: 0.2 }}
                style={{ '--item-hover-color': 'var(--color-neon-blue)' }}
              >
                <span className={styles.iconWrapper} aria-hidden="true">
                  <FaGithub size={22} />
                </span>
                <span className={styles.text}>{github}</span>
              </motion.a>
            </motion.li>
          )}
        </motion.ul>
      </div>
    </section>
  );
}

export default Contact;
