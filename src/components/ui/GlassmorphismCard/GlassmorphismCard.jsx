import styles from './GlassmorphismCard.module.css';

/**
 * GlassmorphismCard — reusable glassmorphism container
 *
 * Props:
 *   children   — card content
 *   className  — optional extra CSS Module class string
 *   onClick    — optional click handler
 *   as         — element type to render (default: 'div')
 */
function GlassmorphismCard({ children, className = '', onClick, as: Tag = 'div', ...rest }) {
  const classes = [styles.card, className].filter(Boolean).join(' ');

  return (
    <Tag
      className={classes}
      onClick={onClick}
      // Ensure keyboard activation works when the card acts as an interactive element
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default GlassmorphismCard;
