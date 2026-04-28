import apiClient from '../api/client';

/**
 * Fetch the gallery items from the backend API.
 * Each item contains `id`, `type`, `src`, `alt`, `caption`, and `sort_order`.
 * @returns {Promise<Array>} Array of gallery item objects.
 */
export function getGallery() {
  return apiClient.get('/gallery');
}
