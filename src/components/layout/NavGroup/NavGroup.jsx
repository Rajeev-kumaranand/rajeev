import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useScrollTo from '../../../hooks/useScrollTo';
import styles from './NavGroup.module.css';

const navContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

function NavGroup({ title, links, index }) {
  const scrollTo = useScrollTo();

  const renderLink = (link) => {
    if (link.external) {
      return (
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          {link.label}
        </a>
      );
    }

    if (link.href.startsWith('#')) {
      return (
        <button
          className={styles.link}
          onClick={() => scrollTo(link.href.slice(1))}
        >
          {link.label}
        </button>
      );
    }

    // Internal route (starts with '/')
    return (
      <Link to={link.href} className={styles.link}>
        {link.label}
      </Link>
    );
  };

  return (
    <motion.div
      className={styles.group}
      variants={navContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <motion.h3 className={styles.title} variants={navItemVariants}>
        {title}
      </motion.h3>
      {links.map((link) => (
        <motion.div key={link.label} variants={navItemVariants}>
          {renderLink(link)}
        </motion.div>
      ))}
    </motion.div>
  );
}

export default NavGroup;
