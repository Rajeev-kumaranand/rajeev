import { useState, useEffect, useRef } from 'react';
import { profileApi, uploadApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import styles from './ProfilePage.module.css';

const FLAT_FIELDS = ['name', 'role', 'location', 'email', 'phone', 'github', 'bio', 'resume', 'photo'];
const HERO_FIELDS = ['title', 'subtitle', 'ctaText'];

const EMPTY_FORM = {
  name: '',
  role: '',
  location: '',
  email: '',
  phone: '',
  github: '',
  bio: '',
  resume: '',
  photo: '',
  hero_title: '',
  hero_subtitle: '',
  hero_ctaText: '',
};

function profileToForm(profile) {
  return {
    name:          profile.name          ?? '',
    role:          profile.role          ?? '',
    location:      profile.location      ?? '',
    email:         profile.email         ?? '',
    phone:         profile.phone         ?? '',
    github:        profile.github        ?? '',
    bio:           profile.bio           ?? '',
    resume:        profile.resume        ?? '',
    photo:         profile.photo         ?? '',
    hero_title:    profile.hero?.title   ?? '',
    hero_subtitle: profile.hero?.subtitle ?? '',
    hero_ctaText:  profile.hero?.ctaText  ?? '',
  };
}

function formToPayload(form, dirtyFields) {
  const payload = {};

  for (const field of FLAT_FIELDS) {
    if (dirtyFields.has(field)) {
      payload[field] = form[field];
    }
  }

  const dirtyHeroFields = HERO_FIELDS.filter(f => dirtyFields.has(`hero_${f}`));
  if (dirtyHeroFields.length > 0) {
    payload.hero = {};
    for (const f of dirtyHeroFields) {
      payload.hero[f] = form[`hero_${f}`];
    }
  }

  return payload;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [baseline, setBaseline] = useState(EMPTY_FORM);
  const [dirtyFields, setDirtyFields] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  useEffect(() => {
    profileApi.get()
      .then(profile => {
        const formData = profileToForm(profile);
        setForm(formData);
        setBaseline(formData);
      })
      .catch(err => {
        showError(err.message || 'Failed to load profile data.');
      })
      .finally(() => {
        setLoading(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setDirtyFields(prev => {
      const next = new Set(prev);
      if (value !== baseline[name]) {
        next.add(name);
      } else {
        next.delete(name);
      }
      return next;
    });
    // Clear inline error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function validate() {
    const newErrors = {};
    if (!form.name.trim()) {
      newErrors.name = 'Name is required.';
    }
    if (!form.role.trim()) {
      newErrors.role = 'Role is required.';
    }
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (dirtyFields.size === 0) {
      showSuccess('No changes to save.');
      return;
    }

    setSubmitting(true);
    clearNotification();

    try {
      const payload = formToPayload(form, dirtyFields);
      const updated = await profileApi.update(payload);
      const updatedForm = profileToForm(updated);
      setForm(updatedForm);
      setBaseline(updatedForm);
      setDirtyFields(new Set());
      setErrors({});
      showSuccess('Profile saved successfully.');
    } catch (err) {
      showError(err.message || 'Failed to save profile.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResumeFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    clearNotification();
    try {
      const result = await uploadApi.upload(file);
      const url = result.url;
      setForm(prev => ({ ...prev, resume: url }));
      setDirtyFields(prev => {
        const next = new Set(prev);
        if (url !== baseline.resume) next.add('resume'); else next.delete('resume');
        return next;
      });
    } catch (err) {
      showError(err.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handlePhotoFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    clearNotification();
    try {
      const result = await uploadApi.upload(file);
      const url = result.url;
      setForm(prev => ({ ...prev, photo: url }));
      setDirtyFields(prev => {
        const next = new Set(prev);
        if (url !== baseline.photo) next.add('photo'); else next.delete('photo');
        return next;
      });
    } catch (err) {
      showError(err.message || 'Failed to upload photo.');
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Profile Manager</h1>
        <LoadingSpinner label="Loading profile…" />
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

      <div className={styles.header}>
        <h1 className={styles.title}>Profile Manager</h1>
        <p className={styles.subtitle}>
          Edit personal info, bio, hero content, and resume link.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>

        {/* ── Personal Info ─────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Personal Info</h2>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="name">
                Name <span className={styles.required}>*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                value={form.name}
                onChange={handleChange}
                autoComplete="off"
              />
              {errors.name && (
                <span className={styles.errorMsg} role="alert">{errors.name}</span>
              )}
            </div>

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
              />
              {errors.role && (
                <span className={styles.errorMsg} role="alert">{errors.role}</span>
              )}
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                className={styles.input}
                value={form.location}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className={styles.input}
                value={form.email}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className={styles.input}
                value={form.phone}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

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
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              name="bio"
              className={styles.textarea}
              value={form.bio}
              onChange={handleChange}
              rows={5}
            />
          </div>
        </section>

        {/* ── Hero Content ──────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Hero Content</h2>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero_title">Hero Title</label>
            <input
              id="hero_title"
              name="hero_title"
              type="text"
              className={styles.input}
              value={form.hero_title}
              onChange={handleChange}
              autoComplete="off"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero_subtitle">Hero Subtitle</label>
            <input
              id="hero_subtitle"
              name="hero_subtitle"
              type="text"
              className={styles.input}
              value={form.hero_subtitle}
              onChange={handleChange}
              autoComplete="off"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="hero_ctaText">CTA Button Text</label>
            <input
              id="hero_ctaText"
              name="hero_ctaText"
              type="text"
              className={styles.input}
              value={form.hero_ctaText}
              onChange={handleChange}
              autoComplete="off"
            />
          </div>
        </section>

        {/* ── Profile Photo ─────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Profile Photo</h2>

          <div className={styles.photoRow}>
            {/* Preview */}
            <div className={styles.photoPreview}>
              {form.photo ? (
                <img src={form.photo} alt="Profile preview" className={styles.photoImg} />
              ) : (
                <div className={styles.photoPlaceholder}>No photo</div>
              )}
            </div>

            {/* Controls */}
            <div className={styles.photoControls}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="photo">Photo URL</label>
                <input
                  id="photo"
                  name="photo"
                  type="text"
                  className={styles.input}
                  value={form.photo}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="https://… or /assets/uploads/…"
                />
              </div>
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => photoInputRef.current?.click()}
                disabled={uploadingPhoto}
                aria-label="Upload profile photo"
              >
                {uploadingPhoto ? 'Uploading…' : 'Upload Photo'}
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                className={styles.hiddenFileInput}
                onChange={handlePhotoFileChange}
                aria-hidden="true"
                tabIndex={-1}
              />
              <p className={styles.fieldHint}>
                Upload a photo or paste a URL. Recommended: square image, min 400×400px.
              </p>
            </div>
          </div>
        </section>

        {/* ── Resume ────────────────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Resume</h2>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="resume">Resume URL</label>
            <div className={styles.resumeRow}>
              <input
                id="resume"
                name="resume"
                type="url"
                className={styles.input}
                value={form.resume}
                onChange={handleChange}
                autoComplete="off"
                placeholder="https://… or /assets/uploads/…"
              />
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label="Upload resume file"
              >
                {uploading ? 'Uploading…' : 'Upload File'}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className={styles.hiddenFileInput}
              onChange={handleResumeFileChange}
              aria-hidden="true"
              tabIndex={-1}
            />
            <p className={styles.fieldHint}>
              Enter a URL directly, or upload a file to auto-populate the URL.
            </p>
          </div>
        </section>

        {/* ── Actions ───────────────────────────────────────────────── */}
        <div className={styles.actions}>
          {dirtyFields.size > 0 && (
            <span className={styles.dirtyIndicator}>
              {dirtyFields.size} unsaved change{dirtyFields.size !== 1 ? 's' : ''}
            </span>
          )}
          <button
            type="submit"
            className={styles.saveBtn}
            disabled={submitting || uploading}
          >
            {submitting ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
