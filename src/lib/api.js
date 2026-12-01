// Talks to the StudyTop backend (Express + MongoDB, see StudyTop-Backend).
//
// The API base can be overridden at build time with VITE_API_BASE_URL, which
// is how local development points at a local backend. In production it
// defaults to the deployed Render instance.
//
// The backend runs on a free tier and sleeps after idle, so the first request
// after a quiet period can take 30–60 seconds. `fetchCourses` therefore waits
// patiently, and on failure falls back to the last good response cached in
// localStorage (or the metadata-only catalogue) instead of showing a blank
// page.

import { enrichCourse, fallbackCatalog } from './catalog.js';
import { getCachedCatalog, setCachedCatalog } from './store.js';

export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  'https://studytop-backend.onrender.com';

async function fetchJson(path, options = {}, timeoutMs = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

// Returns { courses, source, error } where source is one of:
//   'live'    — fresh data from the API
//   'cache'   — last good API response, saved on this device
//   'catalog' — metadata only, no video links (API unreachable, no cache)
export async function fetchCourses() {
  try {
    const res = await fetchJson('/v');
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('Unexpected API response');
    const courses = data.map(enrichCourse);
    setCachedCatalog(data);
    return { courses, source: 'live', error: null };
  } catch (err) {
    const cached = getCachedCatalog();
    if (cached && Array.isArray(cached.courses) && cached.courses.length > 0) {
      return {
        courses: cached.courses.map(enrichCourse),
        source: 'cache',
        error: err,
      };
    }
    return { courses: fallbackCatalog(), source: 'catalog', error: err };
  }
}

export async function getProfile() {
  const res = await fetchJson(
    '/getName',
    { credentials: 'include' },
    15000,
  );
  if (!res.ok) return null;
  return res.json();
}

export async function logout() {
  try {
    await fetchJson('/logout', { credentials: 'include' }, 15000);
  } catch {
    // Logout is best-effort; the session cookie is httpOnly and the user
    // is signed out locally regardless.
  }
}

export async function verifyCertificate(id) {
  const res = await fetchJson(
    `/verify/${encodeURIComponent(id.trim())}`,
    {},
    15000,
  );
  if (!res.ok) return null;
  return res.json();
}
