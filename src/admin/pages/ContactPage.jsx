import { useState, useEffect } from 'react';
import { contactApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './ContactPage.module.css';

const TRUNCATE_LENGTH = 120;

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleString(undefined, {
    year:   'numeric',
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

function MessageBody({ message }) {
  const [expanded, setExpanded] = useState(false);
  const needsTruncation = message && message.length > TRUNCATE_LENGTH;
  const displayText = needsTruncation && !expanded
    ? message.slice(0, TRUNCATE_LENGTH) + '…'
    : message;

  return (
    <span className={styles.messageText}>
      {displayText}
      {needsTruncation && (
        <button
          type="button"
          className={styles.expandBtn}
          onClick={() => setExpanded(prev => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </span>
  );
}

export default function ContactPage() {
  const [messages, setMessages]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { notification, showError, clearNotification } = useNotification();

  // ── Load list on mount ────────────────────────────────────────────────────

  useEffect(() => {
    contactApi.list()
      .then(data => {
        // Sort newest first by created_at
        const sorted = (data ?? []).slice().sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setMessages(sorted);
      })
      .catch(err => showError(err.message || 'Failed to load contact messages.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Delete ────────────────────────────────────────────────────────────────

  function handleDeleteClick(msg) {
    setDeleteTarget(msg);
  }

  async function handleDeleteConfirm() {
    const msg = deleteTarget;
    setDeleteTarget(null);
    clearNotification();

    // Optimistic removal
    setMessages(prev => prev.filter(m => m.id !== msg.id));

    try {
      await contactApi.delete(msg.id);
    } catch (err) {
      // Restore on error
      setMessages(prev => {
        const already = prev.find(m => m.id === msg.id);
        if (already) return prev;
        return [msg, ...prev].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
      });
      showError(err.message || 'Failed to delete message.');
    }
  }

  function handleDeleteCancel() {
    setDeleteTarget(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onDismiss={clearNotification}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Delete message from "${deleteTarget.name}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Contact Messages</h1>
          <p className={styles.subtitle}>
            View and delete contact form submissions from portfolio visitors.
            Messages are ordered newest first.
          </p>
        </div>
      </div>

      {/* ── Message list ────────────────────────────────────────────────── */}
      {loading ? (
        <LoadingSpinner label="Loading contact messages…" />
      ) : messages.length === 0 ? (
        <EmptyState message="No messages yet." />
      ) : (
        <ul className={styles.list}>
          {messages.map(msg => (
            <li key={msg.id} className={styles.listItem}>
              <div className={styles.itemMeta}>
                <span className={styles.itemName}>{msg.name}</span>
                <a
                  href={`mailto:${msg.email}`}
                  className={styles.itemEmail}
                  title={msg.email}
                >
                  {msg.email}
                </a>
                {msg.subject && (
                  <span className={styles.itemSubject}>{msg.subject}</span>
                )}
                <span className={styles.itemDate}>{formatDate(msg.created_at)}</span>
              </div>

              <div className={styles.itemBody}>
                <MessageBody message={msg.message} />
              </div>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={() => handleDeleteClick(msg)}
                  aria-label={`Delete message from ${msg.name}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
