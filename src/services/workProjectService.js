import apiClient from '../api/client';

/**
 * Fetch all public work projects from the backend API.
 * Each project includes a nested `media` array.
 * @returns {Promise<Array>} Array of work project objects.
 */
export function getWorkProjects() {
  return apiClient.get('/work-projects');
}

/**
 * Fetch a single work project by its slug.
 * @param {string} slug - The URL slug of the work project.
 * @returns {Promise<Object>} The work project object.
 * @throws {Error} With `.status === 404` when the project is not found.
 */
export function getWorkProjectBySlug(slug) {
  return apiClient.get('/work-projects/' + encodeURIComponent(slug));
}
