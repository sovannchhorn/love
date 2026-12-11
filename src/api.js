const BASE = '/api/';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(path, options) {
  const response = await fetch(BASE + path, options);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export const get = (path) => request(path);
export const post = (path, body) => request(path, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) });
export const patch = (path, body) => request(path, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify(body) });
export const remove = (path) => request(path, { method: 'DELETE' });
export const upload = (path, formData) => request(path, { method: 'POST', body: formData });
export const fileUrl = (name) => `/uploads/${name}`;
