import apiClient from '../api/client';

/**
 * Fetch the tech stack groups from the backend API.
 * Each group contains a `category` string and an `items` array.
 * @returns {Promise<Array>} Array of tech stack group objects.
 */
export function getTechStack() {
  return apiClient.get('/tech-stack');
}
