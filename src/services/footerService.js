import apiClient from '../api/client';

/**
 * Fetch the footer content from the backend API.
 * Returns an object with the same shape as the static `footerData.js` fallback.
 * @returns {Promise<Object>} The footer content object.
 */
export function getFooter() {
  return apiClient.get('/footer');
}
