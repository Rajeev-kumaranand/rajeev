import apiClient from '../api/client';

/**
 * Fetch the experience list from the backend API.
 * @returns {Promise<Array>} Array of experience objects.
 */
export function getExperience() {
  return apiClient.get('/experience');
}
