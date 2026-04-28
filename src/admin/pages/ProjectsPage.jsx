import { useState, useEffect, useRef } from 'react';
import { projectsApi, projectsMediaApi, uploadApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './ProjectsPage.module.css';

const EMPTY_FORM = {
  project_id: '',
  title: '',
  description: '',
  long_description: '',
  tech: '',
  features: '',
  live: '',
  github: '',
  image: '',
  video: '',
  featured: false,
  sort_order: '',
};

const EMPTY_MEDIA_FORM = {
  type: 'image',
  src: '',
  alt: '',
  sort_order: '',
};

function projectToForm(project) {
  return {
    project_id:       project.project_id       ?? '',
    title:            project.title            ?? '',
    description:      project.description      ?? '',
    long_description: project.long_description ?? '',
    tech:             Array.isArray(project.tech)
      ? project.tech.join(', ')
      : (project.tech ?? ''),
    features:         Array.isArray(project.features)
      ? project.features.join('\n')
      : (project.features ?? ''),
    live:             project.live             ?? '',
    github:           project.github           ?? '',
    image:            project.image            ?? '',
    video:            project.video            ?? '',
    featured:         project.featured         ?? false,
    sort_order:       project.sort_order  != null ? String(project.sort_order) : '',
  };
}

function formToPayload(form) {
  return {
    project_id:       form.project_id.trim(),
    title:            form.title.trim(),
    description:      form.description.trim(),
    long_description: form.long_description.trim(),
    tech:             form.tech
      .split(',')
      .map(t => t.trim())
      .filter(Boolean),
    features:         form.features
      .split('\n')
      .map(f => f.trim())
      .filter(Boolean),
    live:             form.live.trim(),
    github:           form.github.trim(),
    image:            form.image.trim(),
    video:            form.video.trim(),
    featured:         form.featured,
    sort_order:       form.sort_order !== '' ? Number(form.sort_order) : null,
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

export default function ProjectsPage() {
  // ── Projects state ────────────────────────────────────────────────────────
  const [projects, setProjects]         = useState([]);
  const [loading, setLoading]           = useState(true);

  // ── Project form panel ────────────────────────────────────────────────────
  const [panelOpen, setPanelOpen]       = useState(false);
  const [editingProject, setEditingProject] = useState(null); // null = add mode
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [errors, setErrors]             = useState({});
  const [submitting, setSubmitting]     = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // ── Selected project for media management ─────────────────────────────────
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
  const [uploadingMediaFile, setUploadingMediaFile] = useState(false);

  // ── Delete confirmation ───────────────────────────────────────────────────
  // deleteTarget shape: { kind: 'project' | 'media', item }
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fileInputRef      = useRef(null);
  const mediaFileInputRef = useRef(null);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  // ── Load list on mount ────────────────────────────────────────────────────

  useEffect(() => {
    projectsApi.list()
      .then(data => setProjects(data ?? []))
      .catch(err => showError(err.message || 'Failed to load projects.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load media when selected project changes ──────────────────────────────

  useEffect(() => {
    if (!selectedProject) return;
    setLoadingMedia(true);
    setMediaItems([]);
    projectsMediaApi.list(selectedProject.id)
      .then(data => setMediaItems(data ?? []))
      .catch(err => showError(err.message || 'Failed to load media items.'))
      .finally(() => setLoadingMedia(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject?.id]);

  // ── Panel helpers ─────────────────────────────────────────────────────────

  function openAddPanel() {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setPanelOpen(true);
    setMediaPanelOpen(false);
  }

  function openEditPanel(project) {
    setEditingProject(project);
    setForm(projectToForm(project));
    setErrors({});
    setPanelOpen(true);
    setMediaPanelOpen(false);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  // ── Media panel helpers ───────────────────────────────────────────────────

  function openAddMediaPanel() {
    setEditingMedia(null);
    setMediaForm(EMPTY_MEDIA_FORM);
    setMediaErrors({});
    setMediaPanelOpen(true);
    setPanelOpen(false);
  }

  function openEditMediaPanel(item) {
    setEditingMedia(item);
    setMediaForm(mediaItemToForm(item));
    setMediaErrors({});
    setMediaPanelOpen(true);
    setPanelOpen(false);
  }

  function closeMediaPanel() {
    setMediaPanelOpen(false);
    setEditingMedia(null);
    setMediaForm(EMPTY_MEDIA_FORM);
    setMediaErrors({});
  }

  // ── Manage media for a project ────────────────────────────────────────────

  function handleManageMedia(project) {
    setSelectedProject(project);
    setPanelOpen(false);
    setMediaPanelOpen(false);
  }

  // ── Form change handler ───────────────────────────────────────────────────

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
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

  // ── File upload handler (project image) ───────────────────────────────────

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    clearNotification();
    try {
      const result = await uploadApi.upload(file);
      setForm(prev => ({ ...prev, image: result.url }));
      if (errors.image) {
        setErrors(prev => ({ ...prev, image: '' }));
      }
    } catch (err) {
      showError(err.message || 'File upload failed.');
    } finally {
      setUploadingFile(false);
      // Reset file input so the same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // ── File upload handler (media item) ─────────────────────────────────────

  async function handleMediaFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMediaFile(true);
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
      setUploadingMediaFile(false);
      if (mediaFileInputRef.current) mediaFileInputRef.current.value = '';
    }
  }

  // ── Validation ────────────────────────────────────────────────────────────

  function validate() {
    const newErrors = {};
    if (!form.project_id.trim()) {
      newErrors.project_id = 'Project ID is required.';
    }
    if (!form.title.trim()) {
      newErrors.title = 'Title is required.';
    }
    return newErrors;
  }

  // ── Media validation ──────────────────────────────────────────────────────

  function validateMedia() {
    const errs = {};
    if (!mediaForm.src.trim()) errs.src = 'Source URL is required.';
    return errs;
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

      if (editingProject) {
        const updated = await projectsApi.update(editingProject.id, payload);
        setProjects(prev =>
          prev.map(p => (p.id === editingProject.id ? updated : p))
        );
        showSuccess('Project updated successfully.');
      } else {
        const created = await projectsApi.create(payload);
        setProjects(prev => [...prev, created]);
        showSuccess('Project created successfully.');
      }

      closePanel();
    } catch (err) {
      showError(err.message || 'Failed to save project.');
    } finally {
      setSubmitting(false);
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
        const updated = await projectsMediaApi.update(selectedProject.id, editingMedia.id, payload);
        setMediaItems(prev =>
          prev.map(m => (m.id === editingMedia.id ? updated : m))
        );
        showSuccess('Media item updated successfully.');
      } else {
        const created = await projectsMediaApi.create(selectedProject.id, payload);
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

  // ── Delete (optimistic) ───────────────────────────────────────────────────

  function handleDeleteClick(project) {
    setDeleteTarget({ kind: 'project', item: project });
  }

  function handleDeleteMediaClick(item) {
    setDeleteTarget({ kind: 'media', item });
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;
    setDeleteTarget(null);
    clearNotification();

    if (target.kind === 'project') {
      const project = target.item;
      // Optimistic removal
      setProjects(prev => prev.filter(p => p.id !== project.id));
      if (selectedProject?.id === project.id) {
        setSelectedProject(null);
        setMediaItems([]);
      }
      try {
        await projectsApi.delete(project.id);
        showSuccess('Project deleted.');
      } catch (err) {
        // Restore on error
        setProjects(prev => {
          const already = prev.find(p => p.id === project.id);
          if (already) return prev;
          return [...prev, project].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        });
        showError(err.message || 'Failed to delete project.');
      }
    } else {
      const item = target.item;
      setMediaItems(prev => prev.filter(m => m.id !== item.id));
      try {
        await projectsMediaApi.delete(selectedProject.id, item.id);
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
  const anyPanelOpen = panelOpen || mediaPanelOpen;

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
            deleteTarget.kind === 'project'
              ? `Delete project "${deleteTarget.item.title}"? This action cannot be undone.`
              : `Delete media item? This action cannot be undone.`
          }
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects Manager</h1>
          <p className={styles.subtitle}>
            Create, edit, and delete personal / side project records.
          </p>
        </div>
        <button
          type="button"
          className={styles.addBtn}
          onClick={openAddPanel}
        >
          + Add Project
        </button>
      </div>

      {/* ── Two-panel layout ─────────────────────────────────────────────── */}
      <div className={`${styles.twoPanel} ${anyPanelOpen ? styles.twoPanelWithForm : ''}`}>

        {/* ── LEFT: Projects list ──────────────────────────────────────── */}
        <div className={styles.leftPanel}>
          <div className={styles.panelSectionHeader}>
            <h2 className={styles.sectionTitle}>Projects</h2>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading projects…" />
          ) : projects.length === 0 ? (
            <EmptyState message="No projects yet. Click '+ Add Project' to create one." />
          ) : (
            <ul className={styles.list}>
              {projects.map(project => (
                <li
                  key={project.id}
                  className={`${styles.listItem} ${selectedProject?.id === project.id ? styles.listItemSelected : ''}`}
                >
                  <div className={styles.itemInfo}>
                    <span className={styles.itemTitle}>{project.title}</span>
                    <span className={styles.itemId}>{project.project_id}</span>
                    {project.featured && (
                      <span className={styles.featuredBadge}>Featured</span>
                    )}
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => openEditPanel(project)}
                      aria-label={`Edit ${project.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.mediaBtn}
                      onClick={() => handleManageMedia(project)}
                      aria-label={`Manage media for ${project.title}`}
                    >
                      Media
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteClick(project)}
                      aria-label={`Delete ${project.title}`}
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
                          aria-label="Edit media item"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleDeleteMediaClick(item)}
                          aria-label="Delete media item"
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
              <p>Select a project and click <strong>Media</strong> to manage its media items.</p>
            </div>
          )}
        </div>

        {/* ── FORM PANEL: Project form ─────────────────────────────────── */}
        {panelOpen && (
          <div className={styles.formPanel} role="region" aria-label="Project form">
            <div className={styles.formPanelHeader}>
              <h2 className={styles.formPanelTitle}>
                {editingProject ? 'Edit Project' : 'Add Project'}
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

              {/* project_id */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="project_id">
                  Project ID <span className={styles.required}>*</span>
                </label>
                <input
                  id="project_id"
                  name="project_id"
                  type="text"
                  className={`${styles.input} ${errors.project_id ? styles.inputError : ''}`}
                  value={form.project_id}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="e.g. my-project"
                />
                {errors.project_id && (
                  <span className={styles.errorMsg} role="alert">{errors.project_id}</span>
                )}
              </div>

              {/* title */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="title">
                  Title <span className={styles.required}>*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
                  value={form.title}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {errors.title && (
                  <span className={styles.errorMsg} role="alert">{errors.title}</span>
                )}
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

              {/* long_description */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="long_description">
                  Long Description
                </label>
                <textarea
                  id="long_description"
                  name="long_description"
                  className={styles.textarea}
                  value={form.long_description}
                  onChange={handleChange}
                  rows={8}
                  placeholder="Full project writeup, architecture notes, implementation details…"
                />
                <span className={styles.fieldHint}>
                  Optional long-form content for detailed project information
                </span>
              </div>

              {/* tech */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="tech">Tech Stack</label>
                <input
                  id="tech"
                  name="tech"
                  type="text"
                  className={styles.input}
                  value={form.tech}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="React, Node.js, MySQL"
                />
                <span className={styles.fieldHint}>Comma-separated list</span>
              </div>

              {/* features */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="features">Features</label>
                <textarea
                  id="features"
                  name="features"
                  className={styles.textarea}
                  value={form.features}
                  onChange={handleChange}
                  rows={4}
                  placeholder="One feature per line"
                />
                <span className={styles.fieldHint}>One feature per line</span>
              </div>

              {/* live */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="live">Live URL</label>
                <input
                  id="live"
                  name="live"
                  type="url"
                  className={styles.input}
                  value={form.live}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="https://…"
                />
              </div>

              {/* github */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="github">GitHub URL</label>
                <input
                  id="github"
                  name="github"
                  type="url"
                  className={styles.input}
                  value={form.github}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="https://github.com/…"
                />
              </div>

              {/* image */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="image">Image URL</label>
                <input
                  id="image"
                  name="image"
                  type="text"
                  className={styles.input}
                  value={form.image}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="/assets/uploads/…"
                />
                <div className={styles.filePickerRow}>
                  <span className={styles.fieldHint}>Or upload a file:</span>
                  <label className={styles.filePickerLabel}>
                    {uploadingFile ? 'Uploading…' : 'Choose File'}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                      className={styles.fileInput}
                      onChange={handleFileChange}
                      disabled={uploadingFile}
                      aria-label="Upload project image"
                    />
                  </label>
                </div>
              </div>

              {/* video */}
              <div className={styles.field}>
                <label className={styles.label} htmlFor="video">Video URL</label>
                <input
                  id="video"
                  name="video"
                  type="text"
                  className={styles.input}
                  value={form.video}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="/assets/videos/…"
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

              {/* featured */}
              <div className={styles.checkboxField}>
                <label className={styles.checkboxLabel}>
                  <input
                    id="featured"
                    name="featured"
                    type="checkbox"
                    className={styles.checkbox}
                    checked={form.featured}
                    onChange={handleChange}
                  />
                  Featured
                </label>
              </div>

              {/* Actions */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={closePanel}
                  disabled={submitting || uploadingFile}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={submitting || uploadingFile}
                >
                  {submitting
                    ? 'Saving…'
                    : editingProject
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
                    {uploadingMediaFile ? 'Uploading…' : 'Choose File'}
                    <input
                      ref={mediaFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml,video/mp4,video/webm"
                      className={styles.fileInput}
                      onChange={handleMediaFileChange}
                      disabled={uploadingMediaFile}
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
                  placeholder="Descriptive alt text for accessibility"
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
                  disabled={mediaSubmitting || uploadingMediaFile}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={mediaSubmitting || uploadingMediaFile}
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
