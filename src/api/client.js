const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/**
 * Issue a GET request to BASE_URL + path.
 * Returns parsed JSON on success.
 * Throws an Error with .status on HTTP errors or JSON parse failures.
 */
async function get(path) {
  const res = await fetch(`${BASE_URL}${path}`);

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  try {
    return await res.json();
  } catch {
    throw new Error(`Failed to parse JSON response from ${path}`);
  }
}

/**
 * Issue a POST request to BASE_URL + path with JSON body.
 * Returns parsed JSON on success.
 * Throws an Error with .status on HTTP errors or JSON parse failures.
 */
async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  try {
    return await res.json();
  } catch {
    throw new Error(`Failed to parse JSON response from ${path}`);
  }
}

export default { get, post };
