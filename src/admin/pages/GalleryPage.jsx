import { useState, useEffect, useRef } from 'react';
import { galleryApi, uploadApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './GalleryPage.module.css';

const EMPTY_FORM = {
  type:       'image',
  src:        '',
  alt:        '',
  caption:    '',
  sort_order: '',
};

function itemToForm(item) {
  return {
    type:       item.type       ?? 'image',
    src:        item.src        ?? '',
    alt:        item.alt        ?? '',
    caption:    item.caption    ?? '',
    sort_order: item.sort_order != null ? String(item.sort_order) : '',
  };
}

function formToPayload(form) {
  return {
    type:       form.type,
    src:        form.src.trim(),
    alt:        form.alt.trim(),
    caption:    form.caption.trim(),
    sort_order: form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

function truncateSrc(src, maxLen = 50) {
  if (!src) return '—';
  if (src.length <= maxLen) return src;
  return src.slice(0, maxLen - 1) + '…';
}

export default function GalleryPage() {
  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [panelOpen, setPanelOpen]       = useState(false);
  const [editingItem, setEditingItem]   = useState(null); // null = add mode
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [errors, setErrors]             = useState({});
  const [submitting, setSubmitting]     = useState(false);
  const [uploading, setUploading]       = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fileInputRef = useRef(null);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  // ── Load list on mount ────────────────────────────────────────────────────

  useEffect(() => {
    galleryApi.list()
      .then(data => setItems(data ?? []))
      .catch(err => showError(err.message || 'Failed to load gallery items.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Panel helpers ─────────────────────────────────────────────────────────

  function openAddPanel() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setPanelOpen(true);
  }

  function openEditPanel(item) {
    setEditingItem(item);
    setForm(itemToForm(item));
    setErrors({});
    setPanelOpen(true);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  // ── Form change handler ───────────────────────────────────────────────────

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  // ── File picker / upload ──────────────────────────────────────────────────

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    clearNotification();

    try {
      const result = await uploadApi.upload(file);
      const url = result?.url || result?.src || result?.path || '';
      setForm(prev => ({ ...prev, src: url }));
      if (errors.src) {
        setErrors(prev => ({ ...prev, src: '' }));
      }
    } catch (err) {
      showError(err.message || 'File upload failed.');
    } finally {
      setUploading(false);
      // Reset file input so the same file can be re-selected if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // ── Validation ────────────────────────────────────────────────────────────

  function validate() {
    const newErrors = {};
    if (!form.type) {
      newErrors.type = 'Type is required.';
    }
    if (!form.src.trim()) {
      newErrors.src = 'Source URL is required.';
    }
    return newErrors;
  }

  // ── Submit (create / update) ──────────────────────────────────────────────

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    clearNotification();

    try {
      const payload = formToPayload(form);

      if (editingItem) {
        const updated = await galleryApi.update(editingItem.id, payload);
        setItems(prev =>
          prev.map(item => (item.id === editingItem.id ? updated : item))
        );
        showSuccess('Gallery item updated successfully.');
      } else {
        const created = await galleryApi.create(payload);
        setItems(prev => [...prev, created]);
        showSuccess('Gallery item created successfully.');
      }

      closePanel();
    } catch (err) {
      showError(err.message || 'Failed to save gallery item.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete (optimistic) ───────────────────────────────────────────────────

  function handleDeleteClick(item) {
    setDeleteTarget(item);
  }

  async function handleDeleteConfirm() {
    const item = deleteTarget;
    setDeleteTarget(null);

    // Optimistic removal
    setItems(prev => prev.filter(i => i.id !== item.id));
    clearNotification();

    try {
      await galleryApi.delete(item.id);
      showSuccess('Gallery item deleted.');
    } catch (err) {
      // Restore on error
      setItems(prev => {
        const already = prev.find(i => i.id === item.id);
        if (already) return prev;
        return [...prev, item].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      });
      showError(err.message || 'Failed to delete gallery item.');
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
          message={`Delete gallery item "${deleteTarget.alt || truncateSrc(deleteTarget.src)}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Gallery Manager</h1>
          <p className={styles.subtitle}>
            Add, edit, and remove gallery items (images and videos).
          </p>
        </div>
        <button
          type="button"
          className={styles.addBtn}
          onClick={openAddPanel}
        >
          + Add Gallery Item
        </button>
      </div>

      {/* ── Main content + slide-in panel ───────────────────────────────── */}
      <div className={`${styles.layout} ${panelOpen ? styles.layoutWithPanel : ''}`}>

        {/* ── List ──────────────────────────────────────────────────────── */}
        <div className={styles.listArea}>
          {loading ? (
            <LoadingSpinner label="Loading gallery items…" />
          ) : items.length === 0 ? (
            <EmptyState message="No gallery items yet. Click '+ Add Gallery Item' to create one." />
          ) : (
            <ul className={styles.list}>
              {items.map(item => (
                <li key={item.id} className={styles.listItem}>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemType}>{item.type}</span>
                    <span className={styles.itemSrc} title={item.src}>
                      {truncateSrc(item.src)}
                    </span>
                    {item.alt && (
                      <span className={styles.itemAlt}>{item.alt}</span>
                    )}
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => openEditPanel(item)}
                      aria-label={`Edit gallery item ${item.alt || item.src}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteClick(item)}
                      aria-label={`Delete gallery item ${item.alt || item.src}`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── Slide-in form panel ────────────────────────────────────────── */}
        {panelOpen && (
          <div className={styles.panel} role="region" aria-label="Gallery item form">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>
                {editingItem ? 'Edit Gallery Item' : 'Add Gallery Item'}
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closePanel}
                aria-label="Close form panel"
              >
                ✕
              </button>
            </div>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>

              {/* type */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="type">
                  Type <span className={styles.required}>*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  className={`${styles.input} ${errors.type ? styles.inputError : ''}`}
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
                {errors.type && (
                  <span className={styles.errorMsg} role="alert">{errors.type}</span>
                )}
              </div>

              {/* src — URL input + file picker */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="src">
                  Source URL <span className={styles.required}>*</span>
                </label>
                <div className={styles.srcRow}>
                  <input
                    id="src"
                    name="src"
                    type="text"
                    className={`${styles.input} ${styles.srcInput} ${errors.src ? styles.inputError : ''}`}
                    value={form.src}
                    onChange={handleChange}
                    autoComplete="off"
                    placeholder="https://… or /assets/…"
                    disabled={uploading}
                  />
                  <button
                    type="button"
                    className={styles.uploadBtn}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || submitting}
                    aria-label="Pick a file to upload"
                  >
                    {uploading ? '…' : '📁'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    className={styles.hiddenFileInput}
                    onChange={handleFileChange}
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                </div>
                {uploading && (
                  <span className={styles.fieldHint}>Uploading file…</span>
                )}
                {errors.src && (
                  <span className={styles.errorMsg} role="alert">{errors.src}</span>
                )}
              </div>

              {/* alt */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="alt">Alt Text</label>
                <input
                  id="alt"
                  name="alt"
                  type="text"
                  className={styles.input}
                  value={form.alt}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="Descriptive alt text"
                />
              </div>

              {/* caption */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="caption">Caption</label>
                <input
                  id="caption"
                  name="caption"
                  type="text"
                  className={styles.input}
                  value={form.caption}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="Optional caption"
                />
              </div>

              {/* sort_order */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="sort_order">Sort Order</label>
                <input
                  id="sort_order"
                  name="sort_order"
                  type="number"
                  className={styles.input}
                  value={form.sort_order}
                  onChange={handleChange}
                  autoComplete="off"
                  min="0"
                />
              </div>

              {/* Actions */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closePanel}
                  disabled={submitting || uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={submitting || uploading}
                >
                  {submitting
                    ? 'Saving…'
                    : editingItem
                      ? 'Update Item'
                      : 'Create Item'}
                </button>
              </div>

            </form>
          </div>
        )}
      </div>
    </div>
  );
}
