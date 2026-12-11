const BASE = '/api/';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(path, options) {
  const response = await fetch(BASE + path, options);
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return response.json();
}

export const get = (path) => request(path);
export const post = (path, body) => request(path, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) });
export const patch = (path, body) => request(path, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify(body) });
export const remove = (path) => request(path, { method: 'DELETE' });

/** Uploads files directly to Supabase Storage (or local server in dev) and returns stored refs. */
export async function uploadFiles(files) {
  const results = [];
  for (const file of files) {
    const target = await post('upload-url', { filename: file.name });
    let body = file;
    const headers = {};
    if (target.mode === 'supabase') {
      const form = new FormData();
      form.append('cacheControl', '3600');
      form.append('', file);
      body = form;
    } else {
      headers['Content-Type'] = file.type || 'application/octet-stream';
    }
    const res = await fetch(target.uploadUrl, { method: 'PUT', headers, body });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    results.push({ originalName: file.name, file: target.file });
  }
  return results;
}

export const fileUrl = (name) => (!name ? '' : /^https?:\/\//i.test(name) ? name : `/uploads/${name}`);
