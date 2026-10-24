// ---------------------------------------------------------------------------
// contentService.js
// Calls for the admin-editable website text and images (/api/content).
//   fetchContent()          every saved section  -> { content, updatedAt }
//   saveContent(key, data)  admin: replace one section
//   resetContent(key)       admin: put one section back to its defaults
//   uploadContentImage(f)   admin: upload one image file, returns its URL
// ---------------------------------------------------------------------------
import api from './api.js';

export const fetchContent = async () => (await api.get('/content')).data.data;

export const saveContent = async (key, data) => (await api.put(`/content/${key}`, { data })).data.data;

export const resetContent = async (key) => (await api.delete(`/content/${key}`)).data;

export const uploadContentImage = async (file) => {
  const form = new FormData();
  form.append('image', file);
  return (await api.post('/content/upload', form)).data.data.url;
};
