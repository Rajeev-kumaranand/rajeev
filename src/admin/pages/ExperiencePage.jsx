import { useState, useEffect } from 'react';
import { experienceApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './ExperiencePage.module.css';

const EMPTY_FORM = {
  company:    '',
  role:       '',
  type:       '',
  duration:   '',
  description: '',
  highlights: '',
  sort_order: '',
};

function experienceToForm(record) {
  return {
    company:     record.company     ?? '',
    role:        record.role        ?? '',
    type:        record.type        ?? '',
    duration:    record.duration    ?? '',
    description: record.description ?? '',
    highlights:  Array.isArray(record.highlights)
      ? record.highlights.join('\n')
      : (record.highlights ?? ''),
    sort_order:  record.sort_order != null ? String(record.sort_order) : '',
  };
}

function formToPayload(form) {
  return {
    company:     form.company.trim(),
    role:        form.role.trim(),
    type:        form.type.trim(),
    duration:    form.duration.trim(),
    description: form.description.trim(),
    highlights:  form.highlights
      .split('\n')
      .map(h => h.trim())
      .filter(Boolean),
    sort_order:  form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

export default function ExperiencePage() {
  const [records, setRecords]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [panelOpen, setPanelOpen]       = useState(false);
  const [editingRecord, setEditingRecord] = useState(null); // null = add mode
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [errors, setErrors]             = useState({});
  const [submitting, setSubmitting]     = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  // ── Load list on mount ────────────────────────────────────────────────────

  useEffect(() => {
    experienceApi.list()
      .then(data => setRecords(data ?? []))
      .catch(err => showError(err.message || 'Failed to load experience records.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Panel helpers ─────────────────────────────────────────────────────────

  function openAddPanel() {
    setEditingRecord(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setPanelOpen(true);
  }

  function openEditPanel(record) {
    setEditingRecord(record);
    setForm(experienceToForm(record));
    setErrors({});
    setPanelOpen(true);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditingRecord(null);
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

  // ── Validation ────────────────────────────────────────────────────────────

  function validate() {
    const newErrors = {};
    if (!form.company.trim()) {
      newErrors.company = 'Company is required.';
    }
    if (!form.role.trim()) {
      newErrors.role = 'Role is required.';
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

      if (editingRecord) {
        const updated = await experienceApi.update(editingRecord.id, payload);
        setRecords(prev =>
          prev.map(r => (r.id === editingRecord.id ? updated : r))
        );
        showSuccess('Experience record updated successfully.');
      } else {
        const created = await experienceApi.create(payload);
        setRecords(prev => [...prev, created]);
        showSuccess('Experience record created successfully.');
      }

      closePanel();
    } catch (err) {
      showError(err.message || 'Failed to save experience record.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete (optimistic) ───────────────────────────────────────────────────

  function handleDeleteClick(record) {
    setDeleteTarget(record);
  }

  async function handleDeleteConfirm() {
    const record = deleteTarget;
    setDeleteTarget(null);

    // Optimistic removal
    setRecords(prev => prev.filter(r => r.id !== record.id));
    clearNotification();

    try {
      await experienceApi.delete(record.id);
      showSuccess('Experience record deleted.');
    } catch (err) {
      // Restore on error
      setRecords(prev => {
        const already = prev.find(r => r.id === record.id);
        if (already) return prev;
        return [...prev, record].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      });
      showError(err.message || 'Failed to delete experience record.');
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
          message={`Delete experience at "${deleteTarget.company}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Experience Manager</h1>
          <p className={styles.subtitle}>
            Create, edit, and delete professional experience records.
          </p>
        </div>
        <button
          type="button"
          className={styles.addBtn}
          onClick={openAddPanel}
        >
          + Add Experience
        </button>
      </div>

      {/* ── Main content + slide-in panel ───────────────────────────────── */}
      <div className={`${styles.layout} ${panelOpen ? styles.layoutWithPanel : ''}`}>

        {/* ── List ──────────────────────────────────────────────────────── */}
        <div className={styles.listArea}>
          {loading ? (
            <LoadingSpinner label="Loading experience records…" />
          ) : records.length === 0 ? (
            <EmptyState message="No experience records yet. Click '+ Add Experience' to create one." />
          ) : (
            <ul className={styles.list}>
              {records.map(record => (
                <li key={record.id} className={styles.listItem}>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemCompany}>{record.company}</span>
                    <span className={styles.itemRole}>{record.role}</span>
                    {record.duration && (
                      <span className={styles.itemDuration}>{record.duration}</span>
                    )}
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => openEditPanel(record)}
                      aria-label={`Edit ${record.role} at ${record.company}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteClick(record)}
                      aria-label={`Delete ${record.role} at ${record.company}`}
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
          <div className={styles.panel} role="region" aria-label="Experience form">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>
                {editingRecord ? 'Edit Experience' : 'Add Experience'}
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

              {/* company */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="company">
                  Company <span className={styles.required}>*</span>
                </label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  className={`${styles.input} ${errors.company ? styles.inputError : ''}`}
                  value={form.company}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="e.g. Acme Corp"
                />
                {errors.company && (
                  <span className={styles.errorMsg} role="alert">{errors.company}</span>
                )}
              </div>

              {/* role */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="role">
                  Role <span className={styles.required}>*</span>
                </label>
                <input
                  id="role"
                  name="role"
                  type="text"
                  className={`${styles.input} ${errors.role ? styles.inputError : ''}`}
                  value={form.role}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="e.g. Senior Engineer"
                />
                {errors.role && (
                  <span className={styles.errorMsg} role="alert">{errors.role}</span>
                )}
              </div>

              {/* type */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="type">Type</label>
                <input
                  id="type"
                  name="type"
                  type="text"
                  className={styles.input}
                  value={form.type}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="e.g. Full-time, Contract"
                />
              </div>

              {/* duration */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="duration">Duration</label>
                <input
                  id="duration"
                  name="duration"
                  type="text"
                  className={styles.input}
                  value={form.duration}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="e.g. Jan 2022 – Present"
                />
              </div>

              {/* description */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  className={styles.textarea}
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              {/* highlights */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="highlights">Highlights</label>
                <textarea
                  id="highlights"
                  name="highlights"
                  className={styles.textarea}
                  value={form.highlights}
                  onChange={handleChange}
                  rows={4}
                  placeholder="One highlight per line"
                />
                <span className={styles.fieldHint}>One highlight per line</span>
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
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving…'
                    : editingRecord
                      ? 'Update Experience'
                      : 'Create Experience'}
                </button>
              </div>

            </form>
          </div>
        )}
      </div>
    </div>
  );
}
