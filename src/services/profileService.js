import apiClient from '../api/client';

/**
 * Fetch the public profile from the backend API.
 * @returns {Promise<Object>} The profile object.
 */
export function getProfile() {
  return apiClient.get('/profile');
}
