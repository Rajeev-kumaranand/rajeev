import { useState, useEffect, useRef } from 'react';
import { workProjectsApi, projectMediaApi, uploadApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './WorkMediaPage.module.css';

// ── Contribution type enum values ─────────────────────────────────────────────
const CONTRIBUTION_TYPES = [
  // 'Full-Stack Development',
  // 'Frontend Development',
  // 'Backend Development',
  // 'UI/UX Design',
  // 'Mobile Development',
  // 'DevOps',
  // 'Consulting',
  // 'Other',
  "Full Product",
  "Feature Contribution",
  "Worked On Module"
];

// ── Empty form templates ──────────────────────────────────────────────────────
const EMPTY_WORK_FORM = {
  slug: '',
  title: '',
  subheading: '',
  description: '',
  long_description: '',
  contribution_type: '',
  tech_stack: '',
  featured: false,
  sort_order: '',
};

const EMPTY_MEDIA_FORM = {
  type: 'image',
  src: '',
  alt: '',
  sort_order: '',
};

// ── Converters ────────────────────────────────────────────────────────────────
function workProjectToForm(wp) {
  return {
    slug:              wp.slug              ?? '',
    title:             wp.title             ?? '',
    subheading:        wp.subheading        ?? '',
    description:       wp.description       ?? '',
    long_description:  wp.long_description  ?? '',
    contribution_type: wp.contribution_type ?? wp.contributionType ?? '',
    tech_stack:        Array.isArray(wp.tech_stack)
      ? wp.tech_stack.join(', ')
      : (wp.tech_stack ?? ''),
    featured:          wp.featured          ?? false,
    sort_order:        wp.sort_order != null ? String(wp.sort_order) : '',
  };
}

function workFormToPayload(form) {
  return {
    slug:              form.slug.trim(),
    title:             form.title.trim(),
    subheading:        form.subheading.trim(),
    description:       form.description.trim(),
    long_description:  form.long_description.trim(),
    contribution_type: form.contribution_type,
    tech_stack:        form.tech_stack
      .split(',')
      .map(t => t.trim())
      .filter(Boolean),
    featured:          form.featured,
    sort_order:        form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

function mediaItemToForm(item) {
  return {
    type:       item.type       ?? 'image',
    src:        item.src        ?? '',
    alt:        item.alt        ?? '',
    sort_order: item.sort_order != null ? String(item.sort_order) : '',
  };
}

function mediaFormToPayload(form) {
  return {
    type:       form.type,
    src:        form.src.trim(),
    alt:        form.alt.trim(),
    sort_order: form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
export default function WorkMediaPage() {
  // ── Work projects state ───────────────────────────────────────────────────
  const [workProjects, setWorkProjects]     = useState([]);
  const [loadingWork, setLoadingWork]       = useState(true);

  // ── Work project form panel ───────────────────────────────────────────────
  const [workPanelOpen, setWorkPanelOpen]   = useState(false);
  const [editingWork, setEditingWork]       = useState(null);
  const [workForm, setWorkForm]             = useState(EMPTY_WORK_FORM);
  const [workErrors, setWorkErrors]         = useState({});
  const [workSubmitting, setWorkSubmitting] = useState(false);

  // ── Selected project for media management ────────────────────────────────
  const [selectedProject, setSelectedProject] = useState(null);

  // ── Media state ───────────────────────────────────────────────────────────
  const [mediaItems, setMediaItems]         = useState([]);
  const [loadingMedia, setLoadingMedia]     = useState(false);

  // ── Media form panel ──────────────────────────────────────────────────────
  const [mediaPanelOpen, setMediaPanelOpen] = useState(false);
  const [editingMedia, setEditingMedia]     = useState(null);
  const [mediaForm, setMediaForm]           = useState(EMPTY_MEDIA_FORM);
  const [mediaErrors, setMediaErrors]       = useState({});
  const [mediaSubmitting, setMediaSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile]   = useState(false);

  // ── Delete confirmation ───────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget]     = useState(null);
  // deleteTarget shape: { kind: 'work' | 'media', item }

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  const fileInputRef = useRef(null);

  // ── Load work projects on mount ───────────────────────────────────────────
  useEffect(() => {
    workProjectsApi.list()
      .then(data => setWorkProjects(data ?? []))
      .catch(err => showError(err.message || 'Failed to load work projects.'))
      .finally(() => setLoadingWork(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load media when selected project changes ──────────────────────────────
  useEffect(() => {
    if (!selectedProject) return;
    setLoadingMedia(true);
    setMediaItems([]);
    projectMediaApi.list(selectedProject.id)
      .then(data => setMediaItems(data ?? []))
      .catch(err => showError(err.message || 'Failed to load media items.'))
      .finally(() => setLoadingMedia(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject?.id]);

  // ── Work project panel helpers ────────────────────────────────────────────
  function openAddWorkPanel() {
    setEditingWork(null);
    setWorkForm(EMPTY_WORK_FORM);
    setWorkErrors({});
    setWorkPanelOpen(true);
    setMediaPanelOpen(false);
  }

  function openEditWorkPanel(wp) {
    setEditingWork(wp);
    setWorkForm(workProjectToForm(wp));
    setWorkErrors({});
    setWorkPanelOpen(true);
    setMediaPanelOpen(false);
  }

  function closeWorkPanel() {
    setWorkPanelOpen(false);
    setEditingWork(null);
    setWorkForm(EMPTY_WORK_FORM);
    setWorkErrors({});
  }

  // ── Media panel helpers ───────────────────────────────────────────────────
  function openAddMediaPanel() {
    setEditingMedia(null);
    setMediaForm(EMPTY_MEDIA_FORM);
    setMediaErrors({});
    setMediaPanelOpen(true);
    setWorkPanelOpen(false);
  }

  function openEditMediaPanel(item) {
    setEditingMedia(item);
    setMediaForm(mediaItemToForm(item));
    setMediaErrors({});
    setMediaPanelOpen(true);
    setWorkPanelOpen(false);
  }

  function closeMediaPanel() {
    setMediaPanelOpen(false);
    setEditingMedia(null);
    setMediaForm(EMPTY_MEDIA_FORM);
    setMediaErrors({});
  }

  // ── Manage media for a project ────────────────────────────────────────────
  function handleManageMedia(wp) {
    setSelectedProject(wp);
    setWorkPanelOpen(false);
    setMediaPanelOpen(false);
  }

  // ── Work form change handler ──────────────────────────────────────────────
  function handleWorkChange(e) {
    const { name, value, type, checked } = e.target;
    setWorkForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (workErrors[name]) {
      setWorkErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  // ── Media form change handler ─────────────────────────────────────────────
  function handleMediaChange(e) {
    const { name, value } = e.target;
    setMediaForm(prev => ({ ...prev, [name]: value }));
    if (mediaErrors[name]) {
      setMediaErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  // ── File upload handler ───────────────────────────────────────────────────
  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    clearNotification();
    try {
      const result = await uploadApi.upload(file);
      setMediaForm(prev => ({ ...prev, src: result.url }));
      if (mediaErrors.src) {
        setMediaErrors(prev => ({ ...prev, src: '' }));
      }
    } catch (err) {
      showError(err.message || 'File upload failed.');
    } finally {
      setUploadingFile(false);
      // Reset file input so the same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // ── Work project validation ───────────────────────────────────────────────
  function validateWork() {
    const errs = {};
    if (!workForm.slug.trim())  errs.slug  = 'Slug is required.';
    if (!workForm.title.trim()) errs.title = 'Title is required.';
    return errs;
  }

  // ── Media validation ──────────────────────────────────────────────────────
  function validateMedia() {
    const errs = {};
    if (!mediaForm.src.trim()) errs.src = 'Source URL is required.';
    return errs;
  }

  // ── Submit work project ───────────────────────────────────────────────────
  async function handleWorkSubmit(e) {
    e.preventDefault();
    const errs = validateWork();
    if (Object.keys(errs).length > 0) {
      setWorkErrors(errs);
      return;
    }
    setWorkSubmitting(true);
    clearNotification();
    try {
      const payload = workFormToPayload(workForm);
      if (editingWork) {
        const updated = await workProjectsApi.update(editingWork.id, payload);
        setWorkProjects(prev =>
          prev.map(wp => (wp.id === editingWork.id ? updated : wp))
        );
        if (selectedProject?.id === editingWork.id) {
          setSelectedProject(updated);
        }
        showSuccess('Work project updated successfully.');
      } else {
        const created = await workProjectsApi.create(payload);
        setWorkProjects(prev => [...prev, created]);
        showSuccess('Work project created successfully.');
      }
      closeWorkPanel();
    } catch (err) {
      showError(err.message || 'Failed to save work project.');
    } finally {
      setWorkSubmitting(false);
    }
  }

  // ── Submit media item ─────────────────────────────────────────────────────
  async function handleMediaSubmit(e) {
    e.preventDefault();
    const errs = validateMedia();
    if (Object.keys(errs).length > 0) {
      setMediaErrors(errs);
      return;
    }
    setMediaSubmitting(true);
    clearNotification();
    try {
      const payload = mediaFormToPayload(mediaForm);
      if (editingMedia) {
        const updated = await projectMediaApi.update(selectedProject.id, editingMedia.id, payload);
        setMediaItems(prev =>
          prev.map(m => (m.id === editingMedia.id ? updated : m))
        );
        showSuccess('Media item updated successfully.');
      } else {
        const created = await projectMediaApi.create(selectedProject.id, payload);
        setMediaItems(prev => [...prev, created]);
        showSuccess('Media item created successfully.');
      }
      closeMediaPanel();
    } catch (err) {
      showError(err.message || 'Failed to save media item.');
    } finally {
      setMediaSubmitting(false);
    }
  }

  // ── Delete handlers ───────────────────────────────────────────────────────
  function handleDeleteWorkClick(wp) {
    setDeleteTarget({ kind: 'work', item: wp });
  }

  function handleDeleteMediaClick(item) {
    setDeleteTarget({ kind: 'media', item });
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;
    setDeleteTarget(null);
    clearNotification();

    if (target.kind === 'work') {
      const wp = target.item;
      setWorkProjects(prev => prev.filter(p => p.id !== wp.id));
      if (selectedProject?.id === wp.id) {
        setSelectedProject(null);
        setMediaItems([]);
      }
      try {
        await workProjectsApi.delete(wp.id);
        showSuccess('Work project deleted.');
      } catch (err) {
        setWorkProjects(prev => {
          const already = prev.find(p => p.id === wp.id);
          if (already) return prev;
          return [...prev, wp].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        });
        showError(err.message || 'Failed to delete work project.');
      }
    } else {
      const item = target.item;
      setMediaItems(prev => prev.filter(m => m.id !== item.id));
      try {
        await projectMediaApi.delete(selectedProject.id, item.id);
        showSuccess('Media item deleted.');
      } catch (err) {
        setMediaItems(prev => {
          const already = prev.find(m => m.id === item.id);
          if (already) return prev;
          return [...prev, item].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        });
        showError(err.message || 'Failed to delete media item.');
      }
    }
  }

  function handleDeleteCancel() {
    setDeleteTarget(null);
  }

  // ── Determine active panel ────────────────────────────────────────────────
  const anyPanelOpen = workPanelOpen || mediaPanelOpen;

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
          message={
            deleteTarget.kind === 'work'
              ? `Delete work project "${deleteTarget.item.title}"? This will also remove all associated media. This action cannot be undone.`
              : `Delete media item? This action cannot be undone.`
          }
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Work Media Manager</h1>
          <p className={styles.subtitle}>
            Manage work projects and their associated media items.
          </p>
        </div>
        <button
          type="button"
          className={styles.addBtn}
          onClick={openAddWorkPanel}
        >
          + Add Work Project
        </button>
      </div>

      {/* ── Two-panel layout ─────────────────────────────────────────────── */}
      <div className={`${styles.twoPanel} ${anyPanelOpen ? styles.twoPanelWithForm : ''}`}>

        {/* ── LEFT: Work projects list ─────────────────────────────────── */}
        <div className={styles.leftPanel}>
          <div className={styles.panelSectionHeader}>
            <h2 className={styles.sectionTitle}>Work Projects</h2>
          </div>

          {loadingWork ? (
            <LoadingSpinner label="Loading work projects…" />
          ) : workProjects.length === 0 ? (
            <EmptyState message="No work projects yet. Click '+ Add Work Project' to create one." />
          ) : (
            <ul className={styles.list}>
              {workProjects.map(wp => (
                <li
                  key={wp.id}
                  className={`${styles.listItem} ${selectedProject?.id === wp.id ? styles.listItemSelected : ''}`}
                >
                  <div className={styles.itemInfo}>
                    <span className={styles.itemTitle}>{wp.title}</span>
                    <span className={styles.itemSlug}>{wp.slug}</span>
                    {(wp.contribution_type || wp.contributionType) && (
                      <span className={styles.itemBadge}>
                        {wp.contribution_type || wp.contributionType}
                      </span>
                    )}
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => openEditWorkPanel(wp)}
                      aria-label={`Edit ${wp.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.mediaBtn}
                      onClick={() => handleManageMedia(wp)}
                      aria-label={`Manage media for ${wp.title}`}
                    >
                      Media
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteWorkClick(wp)}
                      aria-label={`Delete ${wp.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── RIGHT: Media list for selected project ───────────────────── */}
        <div className={styles.rightPanel}>
          {selectedProject ? (
            <>
              <div className={styles.panelSectionHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    Media — <span className={styles.sectionTitleAccent}>{selectedProject.title}</span>
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.addBtn}
                  onClick={openAddMediaPanel}
                >
                  + Add Media
                </button>
              </div>

              {loadingMedia ? (
                <LoadingSpinner label="Loading media items…" />
              ) : mediaItems.length === 0 ? (
                <EmptyState message="No media items yet. Click '+ Add Media' to add one." />
              ) : (
                <ul className={styles.list}>
                  {mediaItems.map(item => (
                    <li key={item.id} className={styles.listItem}>
                      <div className={styles.itemInfo}>
                        <span className={styles.typeBadge}>{item.type}</span>
                        <span className={styles.itemSrc} title={item.src}>
                          {item.src.length > 50 ? `…${item.src.slice(-47)}` : item.src}
                        </span>
                        {item.alt && (
                          <span className={styles.itemAlt}>{item.alt}</span>
                        )}
                      </div>
                      <div className={styles.itemActions}>
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => openEditMediaPanel(item)}
                          aria-label={`Edit media item`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleDeleteMediaClick(item)}
                          aria-label={`Delete media item`}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className={styles.noSelection}>
              <p>Select a work project and click <strong>Media</strong> to manage its media items.</p>
            </div>
          )}
        </div>

        {/* ── FORM PANEL: Work project form ────────────────────────────── */}
        {workPanelOpen && (
          <div className={styles.formPanel} role="region" aria-label="Work project form">
            <div className={styles.formPanelHeader}>
              <h2 className={styles.formPanelTitle}>
                {editingWork ? 'Edit Work Project' : 'Add Work Project'}
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeWorkPanel}
                aria-label="Close form panel"
              >
                ✕
              </button>
            </div>

            <form className={styles.form} onSubmit={handleWorkSubmit} noValidate>

              {/* slug */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-slug">
                  Slug <span className={styles.required}>*</span>
                </label>
                <input
                  id="wp-slug"
                  name="slug"
                  type="text"
                  className={`${styles.input} ${workErrors.slug ? styles.inputError : ''}`}
                  value={workForm.slug}
                  onChange={handleWorkChange}
                  autoComplete="off"
                  placeholder="e.g. my-work-project"
                />
                {workErrors.slug && (
                  <span className={styles.errorMsg} role="alert">{workErrors.slug}</span>
                )}
              </div>

              {/* title */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-title">
                  Title <span className={styles.required}>*</span>
                </label>
                <input
                  id="wp-title"
                  name="title"
                  type="text"
                  className={`${styles.input} ${workErrors.title ? styles.inputError : ''}`}
                  value={workForm.title}
                  onChange={handleWorkChange}
                  autoComplete="off"
                />
                {workErrors.title && (
                  <span className={styles.errorMsg} role="alert">{workErrors.title}</span>
                )}
              </div>

              {/* subheading */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-subheading">Subheading</label>
                <input
                  id="wp-subheading"
                  name="subheading"
                  type="text"
                  className={styles.input}
                  value={workForm.subheading}
                  onChange={handleWorkChange}
                  autoComplete="off"
                />
              </div>

              {/* description */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-description">Description</label>
                <textarea
                  id="wp-description"
                  name="description"
                  className={styles.textarea}
                  value={workForm.description}
                  onChange={handleWorkChange}
                  rows={3}
                />
              </div>

              {/* long_description */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-long-description">
                  Long Description
                </label>
                <textarea
                  id="wp-long-description"
                  name="long_description"
                  className={styles.textarea}
                  value={workForm.long_description}
                  onChange={handleWorkChange}
                  rows={8}
                  placeholder="Detailed case study content, architecture notes, implementation details…"
                />
                <span className={styles.fieldHint}>
                  Optional long-form content for detailed work project information
                </span>
              </div>

              {/* contribution_type */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-contribution-type">
                  Contribution Type
                </label>
                <select
                  id="wp-contribution-type"
                  name="contribution_type"
                  className={styles.select}
                  value={workForm.contribution_type}
                  onChange={handleWorkChange}
                >
                  <option value="">— Select —</option>
                  {CONTRIBUTION_TYPES.map(ct => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </select>
              </div>

              {/* tech_stack */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-tech-stack">Tech Stack</label>
                <input
                  id="wp-tech-stack"
                  name="tech_stack"
                  type="text"
                  className={styles.input}
                  value={workForm.tech_stack}
                  onChange={handleWorkChange}
                  autoComplete="off"
                  placeholder="React, Node.js, MySQL"
                />
                <span className={styles.fieldHint}>Comma-separated list</span>
              </div>

              {/* sort_order */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="wp-sort-order">Sort Order</label>
                <input
                  id="wp-sort-order"
                  name="sort_order"
                  type="number"
                  className={styles.input}
                  value={workForm.sort_order}
                  onChange={handleWorkChange}
                  autoComplete="off"
                  min="0"
                />
              </div>

              {/* featured */}
              <div className={styles.checkboxField}>
                <label className={styles.checkboxLabel}>
                  <input
                    id="wp-featured"
                    name="featured"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={workForm.featured}
                    onChange={handleWorkChange}
                  />
                  Featured
                </label>
              </div>

              {/* Actions */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closeWorkPanel}
                  disabled={workSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={workSubmitting}
                >
                  {workSubmitting
                    ? 'Saving…'
                    : editingWork
                      ? 'Update Project'
                      : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── FORM PANEL: Media item form ──────────────────────────────── */}
        {mediaPanelOpen && selectedProject && (
          <div className={styles.formPanel} role="region" aria-label="Media item form">
            <div className={styles.formPanelHeader}>
              <h2 className={styles.formPanelTitle}>
                {editingMedia ? 'Edit Media Item' : 'Add Media Item'}
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeMediaPanel}
                aria-label="Close media form panel"
              >
                ✕
              </button>
            </div>

            <form className={styles.form} onSubmit={handleMediaSubmit} noValidate>

              {/* type */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="media-type">Type</label>
                <select
                  id="media-type"
                  name="type"
                  className={styles.select}
                  value={mediaForm.type}
                  onChange={handleMediaChange}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>

              {/* src + file picker */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="media-src">
                  Source URL <span className={styles.required}>*</span>
                </label>
                <input
                  id="media-src"
                  name="src"
                  type="text"
                  className={`${styles.input} ${mediaErrors.src ? styles.inputError : ''}`}
                  value={mediaForm.src}
                  onChange={handleMediaChange}
                  autoComplete="off"
                  placeholder="/assets/uploads/…"
                />
                {mediaErrors.src && (
                  <span className={styles.errorMsg} role="alert">{mediaErrors.src}</span>
                )}
                <div className={styles.filePickerRow}>
                  <span className={styles.fieldHint}>Or upload a file:</span>
                  <label className={styles.filePickerLabel}>
                    {uploadingFile ? 'Uploading…' : 'Choose File'}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm"
                      className={styles.fileInput}
                      onChange={handleFileChange}
                      disabled={uploadingFile}
                      aria-label="Upload media file"
                    />
                  </label>
                </div>
              </div>

              {/* alt */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="media-alt">Alt Text</label>
                <input
                  id="media-alt"
                  name="alt"
                  type="text"
                  className={styles.input}
                  value={mediaForm.alt}
                  onChange={handleMediaChange}
                  autoComplete="off"
                  placeholder="Descriptive alt text"
                />
              </div>

              {/* sort_order */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="media-sort-order">Sort Order</label>
                <input
                  id="media-sort-order"
                  name="sort_order"
                  type="number"
                  className={styles.input}
                  value={mediaForm.sort_order}
                  onChange={handleMediaChange}
                  autoComplete="off"
                  min="0"
                />
              </div>

              {/* Actions */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closeMediaPanel}
                  disabled={mediaSubmitting || uploadingFile}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={mediaSubmitting || uploadingFile}
                >
                  {mediaSubmitting
                    ? 'Saving…'
                    : editingMedia
                      ? 'Update Media'
                      : 'Add Media'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
