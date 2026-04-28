import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { settingsApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import styles from './SettingsPage.module.css';

const EMPTY_FORM = {
  currentPassword: '',
  newUsername: '',
  newPassword: '',
  confirmNewPassword: '',
};

export default function SettingsPage() {
  const { admin } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear inline error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function validate() {
    const newErrors = {};

    if (!form.currentPassword) {
      newErrors.currentPassword = 'Current password is required.';
    }

    if (form.newPassword && form.newPassword !== form.confirmNewPassword) {
      newErrors.confirmNewPassword = 'Passwords do not match.';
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

    setSubmitting(true);
    clearNotification();

    try {
      const payload = { currentPassword: form.currentPassword };
      if (form.newUsername.trim()) {
        payload.newUsername = form.newUsername.trim();
      }
      if (form.newPassword) {
        payload.newPassword = form.newPassword;
      }

      await settingsApi.update(payload);

      // Clear password fields on success, keep newUsername if it was set
      setForm(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }));
      setErrors({});
      showSuccess('Account settings updated successfully.');
    } catch (err) {
      showError(err.message || 'Failed to update settings.');
    } finally {
      setSubmitting(false);
    }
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
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>
          Update your admin account username and password.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>

        {/* ── Current Account ───────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Current Account</h2>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="currentUsername">
              Username
            </label>
            <input
              id="currentUsername"
              type="text"
              className={`${styles.input} ${styles.readOnly}`}
              value={admin?.username ?? ''}
              readOnly
              aria-readonly="true"
            />
            <p className={styles.fieldHint}>
              Your current username. Enter a new username below to change it.
            </p>
          </div>
        </section>

        {/* ── Change Credentials ────────────────────────────────────── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Change Credentials</h2>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="currentPassword">
              Current Password <span className={styles.required}>*</span>
            </label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              className={`${styles.input} ${errors.currentPassword ? styles.inputError : ''}`}
              value={form.currentPassword}
              onChange={handleChange}
              autoComplete="current-password"
            />
            {errors.currentPassword && (
              <span className={styles.errorMsg} role="alert">
                {errors.currentPassword}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="newUsername">
              New Username <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="newUsername"
              name="newUsername"
              type="text"
              className={styles.input}
              value={form.newUsername}
              onChange={handleChange}
              autoComplete="username"
              placeholder="Leave blank to keep current username"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="newPassword">
              New Password <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              className={styles.input}
              value={form.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
              placeholder="Leave blank to keep current password"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="confirmNewPassword">
              Confirm New Password <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="confirmNewPassword"
              name="confirmNewPassword"
              type="password"
              className={`${styles.input} ${errors.confirmNewPassword ? styles.inputError : ''}`}
              value={form.confirmNewPassword}
              onChange={handleChange}
              autoComplete="new-password"
              placeholder="Re-enter new password"
            />
            {errors.confirmNewPassword && (
              <span className={styles.errorMsg} role="alert">
                {errors.confirmNewPassword}
              </span>
            )}
          </div>
        </section>

        {/* ── Actions ───────────────────────────────────────────────── */}
        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.saveBtn}
            disabled={submitting}
          >
            {submitting ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
