import apiClient from '../api/client';

/**
 * Fetch the public projects list from the backend API.
 * @returns {Promise<Array>} Array of project objects.
 */
export function getProjects() {
  return apiClient.get('/projects');
}
