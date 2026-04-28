import { useState, useEffect, useRef } from 'react';
import { techStackApi, uploadApi } from '../services/api';
import { useNotification } from '../components/ui/useNotification';
import Notification from '../components/ui/Notification';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import styles from './TechStackPage.module.css';

// ── Empty form shapes ─────────────────────────────────────────────────────────

const EMPTY_GROUP_FORM = {
  category:   '',
  sort_order: '',
};

const EMPTY_ITEM_FORM = {
  label:      '',
  icon:       '',
  sort_order: '',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function groupToForm(group) {
  return {
    category:   group.category   ?? '',
    sort_order: group.sort_order != null ? String(group.sort_order) : '',
  };
}

function itemToForm(item) {
  return {
    label:      item.label      ?? '',
    icon:       item.icon       ?? '',
    sort_order: item.sort_order != null ? String(item.sort_order) : '',
  };
}

function groupFormToPayload(form) {
  return {
    category:   form.category.trim(),
    sort_order: form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

function itemFormToPayload(form) {
  return {
    label:      form.label.trim(),
    icon:       form.icon.trim() || null,
    sort_order: form.sort_order !== '' ? Number(form.sort_order) : null,
  };
}

// ── Panel mode constants ──────────────────────────────────────────────────────

const PANEL_NONE       = null;
const PANEL_ADD_GROUP  = 'add_group';
const PANEL_EDIT_GROUP = 'edit_group';
const PANEL_ADD_ITEM   = 'add_item';
const PANEL_EDIT_ITEM  = 'edit_item';

// ── Component ─────────────────────────────────────────────────────────────────

export default function TechStackPage() {
  const [groups, setGroups]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  // Panel state
  const [panelMode, setPanelMode]       = useState(PANEL_NONE);
  const [activeGroup, setActiveGroup]   = useState(null); // group being edited or parent for item ops
  const [activeItem, setActiveItem]     = useState(null); // item being edited

  // Form state
  const [groupForm, setGroupForm]       = useState(EMPTY_GROUP_FORM);
  const [itemForm, setItemForm]         = useState(EMPTY_ITEM_FORM);
  const [groupErrors, setGroupErrors]   = useState({});
  const [itemErrors, setItemErrors]     = useState({});
  const [submitting, setSubmitting]     = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  // deleteTarget shape: { type: 'group', group } | { type: 'item', group, item }

  // File upload state
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef(null);

  const { notification, showSuccess, showError, clearNotification } = useNotification();

  // ── Load on mount ───────────────────────────────────────────────────────────

  useEffect(() => {
    techStackApi.list()
      .then(data => setGroups(data ?? []))
      .catch(err => showError(err.message || 'Failed to load tech stack.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Accordion toggle ────────────────────────────────────────────────────────

  function toggleGroup(groupId) {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }

  // ── Panel helpers ───────────────────────────────────────────────────────────

  function closePanel() {
    setPanelMode(PANEL_NONE);
    setActiveGroup(null);
    setActiveItem(null);
    setGroupForm(EMPTY_GROUP_FORM);
    setItemForm(EMPTY_ITEM_FORM);
    setGroupErrors({});
    setItemErrors({});
  }

  function openAddGroup() {
    setActiveGroup(null);
    setActiveItem(null);
    setGroupForm(EMPTY_GROUP_FORM);
    setGroupErrors({});
    setPanelMode(PANEL_ADD_GROUP);
  }

  function openEditGroup(group) {
    setActiveGroup(group);
    setActiveItem(null);
    setGroupForm(groupToForm(group));
    setGroupErrors({});
    setPanelMode(PANEL_EDIT_GROUP);
  }

  function openAddItem(group) {
    setActiveGroup(group);
    setActiveItem(null);
    setItemForm(EMPTY_ITEM_FORM);
    setItemErrors({});
    setPanelMode(PANEL_ADD_ITEM);
    // Auto-expand the group so the user can see items
    setExpandedGroups(prev => new Set([...prev, group.id]));
  }

  function openEditItem(group, item) {
    setActiveGroup(group);
    setActiveItem(item);
    setItemForm(itemToForm(item));
    setItemErrors({});
    setPanelMode(PANEL_EDIT_ITEM);
  }

  // ── Form change handlers ────────────────────────────────────────────────────

  function handleGroupChange(e) {
    const { name, value } = e.target;
    setGroupForm(prev => ({ ...prev, [name]: value }));
    if (groupErrors[name]) {
      setGroupErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function handleItemChange(e) {
    const { name, value } = e.target;
    setItemForm(prev => ({ ...prev, [name]: value }));
    if (itemErrors[name]) {
      setItemErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  // ── File upload handler ─────────────────────────────────────────────────────

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    clearNotification();
    try {
      const result = await uploadApi.upload(file);
      setItemForm(prev => ({ ...prev, icon: result.url }));
      if (itemErrors.icon) {
        setItemErrors(prev => ({ ...prev, icon: '' }));
      }
      showSuccess('Icon file uploaded successfully.');
    } catch (err) {
      showError(err.message || 'File upload failed.');
    } finally {
      setUploadingFile(false);
      // Reset file input so the same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // ── Validation ──────────────────────────────────────────────────────────────

  function validateGroupForm() {
    const errs = {};
    if (!groupForm.category.trim()) {
      errs.category = 'Category is required.';
    }
    return errs;
  }

  function validateItemForm() {
    const errs = {};
    if (!itemForm.label.trim()) {
      errs.label = 'Label is required.';
    }
    return errs;
  }

  // ── Group submit ────────────────────────────────────────────────────────────

  async function handleGroupSubmit(e) {
    e.preventDefault();

    const errs = validateGroupForm();
    if (Object.keys(errs).length > 0) {
      setGroupErrors(errs);
      return;
    }

    setSubmitting(true);
    clearNotification();

    try {
      const payload = groupFormToPayload(groupForm);

      if (panelMode === PANEL_EDIT_GROUP) {
        const updated = await techStackApi.updateGroup(activeGroup.id, payload);
        setGroups(prev =>
          prev.map(g => (g.id === activeGroup.id ? { ...g, ...updated } : g))
        );
        showSuccess('Group updated successfully.');
      } else {
        const created = await techStackApi.createGroup(payload);
        setGroups(prev => [...prev, { ...created, items: [] }]);
        showSuccess('Group created successfully.');
      }

      closePanel();
    } catch (err) {
      showError(err.message || 'Failed to save group.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Item submit ─────────────────────────────────────────────────────────────

  async function handleItemSubmit(e) {
    e.preventDefault();

    const errs = validateItemForm();
    if (Object.keys(errs).length > 0) {
      setItemErrors(errs);
      return;
    }

    setSubmitting(true);
    clearNotification();

    try {
      const payload = itemFormToPayload(itemForm);

      if (panelMode === PANEL_EDIT_ITEM) {
        const updated = await techStackApi.updateItem(activeGroup.id, activeItem.id, payload);
        setGroups(prev =>
          prev.map(g => {
            if (g.id !== activeGroup.id) return g;
            return {
              ...g,
              items: (g.items ?? []).map(it =>
                it.id === activeItem.id ? { ...it, ...updated } : it
              ),
            };
          })
        );
        showSuccess('Item updated successfully.');
      } else {
        const created = await techStackApi.createItem(activeGroup.id, payload);
        setGroups(prev =>
          prev.map(g => {
            if (g.id !== activeGroup.id) return g;
            return { ...g, items: [...(g.items ?? []), created] };
          })
        );
        showSuccess('Item created successfully.');
      }

      closePanel();
    } catch (err) {
      showError(err.message || 'Failed to save item.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete handlers ─────────────────────────────────────────────────────────

  function handleDeleteGroupClick(group) {
    setDeleteTarget({ type: 'group', group });
  }

  function handleDeleteItemClick(group, item) {
    setDeleteTarget({ type: 'item', group, item });
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget;
    setDeleteTarget(null);
    clearNotification();

    if (target.type === 'group') {
      const { group } = target;
      // Optimistic removal
      setGroups(prev => prev.filter(g => g.id !== group.id));
      // Close panel if editing this group or one of its items
      if (
        panelMode !== PANEL_NONE &&
        activeGroup?.id === group.id
      ) {
        closePanel();
      }

      try {
        await techStackApi.deleteGroup(group.id);
        showSuccess(`Group "${group.category}" and all its items deleted.`);
      } catch (err) {
        // Restore on error
        setGroups(prev => {
          const already = prev.find(g => g.id === group.id);
          if (already) return prev;
          return [...prev, group].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        });
        showError(err.message || 'Failed to delete group.');
      }
    } else {
      const { group, item } = target;
      // Optimistic removal
      setGroups(prev =>
        prev.map(g => {
          if (g.id !== group.id) return g;
          return { ...g, items: (g.items ?? []).filter(it => it.id !== item.id) };
        })
      );
      // Close panel if editing this item
      if (panelMode !== PANEL_NONE && activeItem?.id === item.id) {
        closePanel();
      }

      try {
        await techStackApi.deleteItem(group.id, item.id);
        showSuccess(`Item "${item.label}" deleted.`);
      } catch (err) {
        // Restore on error
        setGroups(prev =>
          prev.map(g => {
            if (g.id !== group.id) return g;
            const already = (g.items ?? []).find(it => it.id === item.id);
            if (already) return g;
            return {
              ...g,
              items: [...(g.items ?? []), item].sort(
                (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
              ),
            };
          })
        );
        showError(err.message || 'Failed to delete item.');
      }
    }
  }

  function handleDeleteCancel() {
    setDeleteTarget(null);
  }

  // ── Derived panel state ─────────────────────────────────────────────────────

  const panelOpen = panelMode !== PANEL_NONE;
  const isGroupPanel = panelMode === PANEL_ADD_GROUP || panelMode === PANEL_EDIT_GROUP;
  const isItemPanel  = panelMode === PANEL_ADD_ITEM  || panelMode === PANEL_EDIT_ITEM;

  // ── Delete dialog message ───────────────────────────────────────────────────

  function deleteMessage() {
    if (!deleteTarget) return '';
    if (deleteTarget.type === 'group') {
      return `Delete group "${deleteTarget.group.category}"? This will also permanently delete all items in this group. This action cannot be undone.`;
    }
    return `Delete item "${deleteTarget.item.label}"? This action cannot be undone.`;
  }

  // ── Render ──────────────────────────────────────────────────────────────────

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
          message={deleteMessage()}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Tech Stack Manager</h1>
          <p className={styles.subtitle}>
            Manage tech stack groups (categories) and their items.
          </p>
        </div>
        <button
          type="button"
          className={styles.addBtn}
          onClick={openAddGroup}
        >
          + Add Group
        </button>
      </div>

      {/* ── Main content + slide-in panel ───────────────────────────────── */}
      <div className={`${styles.layout} ${panelOpen ? styles.layoutWithPanel : ''}`}>

        {/* ── Accordion list ────────────────────────────────────────────── */}
        <div className={styles.listArea}>
          {loading ? (
            <LoadingSpinner label="Loading tech stack…" />
          ) : groups.length === 0 ? (
            <EmptyState message="No tech stack groups yet. Click '+ Add Group' to create one." />
          ) : (
            <ul className={styles.groupList}>
              {groups.map(group => {
                const isExpanded = expandedGroups.has(group.id);
                const itemCount  = (group.items ?? []).length;

                return (
                  <li key={group.id} className={styles.groupItem}>
                    {/* ── Group header row ──────────────────────────────── */}
                    <div className={styles.groupRow}>
                      <button
                        type="button"
                        className={styles.groupToggle}
                        onClick={() => toggleGroup(group.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`group-items-${group.id}`}
                      >
                        <span className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ''}`}>
                          ▶
                        </span>
                        <span className={styles.groupCategory}>{group.category}</span>
                        <span className={styles.itemCount}>
                          {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                      </button>

                      <div className={styles.groupActions}>
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => openEditGroup(group)}
                          aria-label={`Edit group ${group.category}`}
                        >
                          Edit Group
                        </button>
                        <button
                          type="button"
                          className={styles.addItemBtn}
                          onClick={() => openAddItem(group)}
                          aria-label={`Add item to group ${group.category}`}
                        >
                          + Add Item
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleDeleteGroupClick(group)}
                          aria-label={`Delete group ${group.category}`}
                        >
                          Delete Group
                        </button>
                      </div>
                    </div>

                    {/* ── Expanded items ────────────────────────────────── */}
                    {isExpanded && (
                      <div
                        id={`group-items-${group.id}`}
                        className={styles.itemsContainer}
                      >
                        {itemCount === 0 ? (
                          <p className={styles.noItems}>
                            No items in this group yet. Click &quot;+ Add Item&quot; to add one.
                          </p>
                        ) : (
                          <ul className={styles.itemList}>
                            {(group.items ?? []).map(item => (
                              <li key={item.id} className={styles.techItem}>
                                <div className={styles.techItemInfo}>
                                  {item.icon && (
                                    <span className={styles.techItemIcon}>{item.icon}</span>
                                  )}
                                  <span className={styles.techItemLabel}>{item.label}</span>
                                  {item.sort_order != null && (
                                    <span className={styles.techItemOrder}>
                                      #{item.sort_order}
                                    </span>
                                  )}
                                </div>
                                <div className={styles.techItemActions}>
                                  <button
                                    type="button"
                                    className={styles.editBtn}
                                    onClick={() => openEditItem(group, item)}
                                    aria-label={`Edit item ${item.label}`}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.deleteBtn}
                                    onClick={() => handleDeleteItemClick(group, item)}
                                    aria-label={`Delete item ${item.label}`}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ── Slide-in form panel ────────────────────────────────────────── */}
        {panelOpen && (
          <div className={styles.panel} role="region" aria-label="Tech stack form">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>
                {panelMode === PANEL_ADD_GROUP  && 'Add Group'}
                {panelMode === PANEL_EDIT_GROUP && 'Edit Group'}
                {panelMode === PANEL_ADD_ITEM   && `Add Item — ${activeGroup?.category}`}
                {panelMode === PANEL_EDIT_ITEM  && `Edit Item — ${activeGroup?.category}`}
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

            {/* ── Group form ──────────────────────────────────────────── */}
            {isGroupPanel && (
              <form className={styles.form} onSubmit={handleGroupSubmit} noValidate>

                {/* category */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="category">
                    Category <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="category"
                    name="category"
                    type="text"
                    className={`${styles.input} ${groupErrors.category ? styles.inputError : ''}`}
                    value={groupForm.category}
                    onChange={handleGroupChange}
                    autoComplete="off"
                    placeholder="e.g. Frontend, Backend, DevOps"
                  />
                  {groupErrors.category && (
                    <span className={styles.errorMsg} role="alert">
                      {groupErrors.category}
                    </span>
                  )}
                </div>

                {/* sort_order */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="group_sort_order">
                    Sort Order
                  </label>
                  <input
                    id="group_sort_order"
                    name="sort_order"
                    type="number"
                    className={styles.input}
                    value={groupForm.sort_order}
                    onChange={handleGroupChange}
                    autoComplete="off"
                    min="0"
                  />
                </div>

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
                      : panelMode === PANEL_EDIT_GROUP
                        ? 'Update Group'
                        : 'Create Group'}
                  </button>
                </div>
              </form>
            )}

            {/* ── Item form ───────────────────────────────────────────── */}
            {isItemPanel && (
              <form className={styles.form} onSubmit={handleItemSubmit} noValidate>

                {/* label */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="label">
                    Label <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="label"
                    name="label"
                    type="text"
                    className={`${styles.input} ${itemErrors.label ? styles.inputError : ''}`}
                    value={itemForm.label}
                    onChange={handleItemChange}
                    autoComplete="off"
                    placeholder="e.g. React, Node.js, Docker"
                  />
                  {itemErrors.label && (
                    <span className={styles.errorMsg} role="alert">
                      {itemErrors.label}
                    </span>
                  )}
                </div>

                {/* icon */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="icon">
                    Icon <span className={styles.optional}>(optional)</span>
                  </label>
                  <input
                    id="icon"
                    name="icon"
                    type="text"
                    className={styles.input}
                    value={itemForm.icon}
                    onChange={handleItemChange}
                    autoComplete="off"
                    placeholder="e.g. react, nodejs, docker"
                  />
                  <span className={styles.fieldHint}>
                    Icon identifier or emoji for this tech item.
                  </span>
                  <div className={styles.filePickerRow}>
                    <span className={styles.fieldHint}>Or upload an icon file:</span>
                    <label className={styles.filePickerLabel}>
                      {uploadingFile ? 'Uploading…' : 'Choose File'}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                        className={styles.fileInput}
                        onChange={handleFileChange}
                        disabled={uploadingFile}
                        aria-label="Upload icon file"
                      />
                    </label>
                  </div>
                </div>

                {/* sort_order */}
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="item_sort_order">
                    Sort Order
                  </label>
                  <input
                    id="item_sort_order"
                    name="sort_order"
                    type="number"
                    className={styles.input}
                    value={itemForm.sort_order}
                    onChange={handleItemChange}
                    autoComplete="off"
                    min="0"
                  />
                </div>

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
                      : panelMode === PANEL_EDIT_ITEM
                        ? 'Update Item'
                        : 'Create Item'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
