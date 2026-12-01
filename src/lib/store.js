// Local learner state, persisted in localStorage.
//
// Progress, My List, ratings and the study streak are all kept on the device
// for now, so the app works without an account. The backend already stores
// courses and certificates; syncing this state to an account is the natural
// next step (see README — Roadmap).

const KEYS = {
  progress: 'studytop.progress.v1', // { [courseId]: [completedLectureIndexes] }
  myList: 'studytop.mylist.v1', // [courseId]
  ratings: 'studytop.ratings.v1', // { [courseId]: 1..5 }
  days: 'studytop.days.v1', // ['YYYY-MM-DD', ...] days with study activity
  catalog: 'studytop.catalog.v1', // last good GET /v response
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable (private mode) — the app still works,
    // it just won't remember anything between visits.
  }
}

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// --- Progress ---------------------------------------------------------------

export function getCompleted(courseId) {
  const all = read(KEYS.progress, {});
  return Array.isArray(all[courseId]) ? all[courseId] : [];
}

export function isLectureDone(courseId, index) {
  return getCompleted(courseId).includes(index);
}

export function toggleLecture(courseId, index) {
  const all = read(KEYS.progress, {});
  const done = new Set(all[courseId] || []);
  if (done.has(index)) {
    done.delete(index);
  } else {
    done.add(index);
    recordStudyDay();
  }
  all[courseId] = [...done].sort((a, b) => a - b);
  write(KEYS.progress, all);
  return all[courseId];
}

export function progressPercent(courseId, totalLectures) {
  if (!totalLectures) return 0;
  return Math.round((getCompleted(courseId).length / totalLectures) * 100);
}

// Index of the first lecture the learner has not finished yet.
export function nextLecture(courseId, totalLectures) {
  const done = new Set(getCompleted(courseId));
  for (let i = 0; i < totalLectures; i++) {
    if (!done.has(i)) return i;
  }
  return 0;
}

export function totalLecturesDone() {
  const all = read(KEYS.progress, {});
  return Object.values(all).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0,
  );
}

export function coursesStarted() {
  const all = read(KEYS.progress, {});
  return Object.values(all).filter(
    (list) => Array.isArray(list) && list.length > 0,
  ).length;
}

// --- My List ----------------------------------------------------------------

export function getMyList() {
  return read(KEYS.myList, []);
}

export function inMyList(courseId) {
  return getMyList().includes(courseId);
}

export function toggleMyList(courseId) {
  const list = getMyList();
  const next = list.includes(courseId)
    ? list.filter((id) => id !== courseId)
    : [...list, courseId];
  write(KEYS.myList, next);
  return next;
}

// --- Ratings ----------------------------------------------------------------

export function getUserRating(courseId) {
  const all = read(KEYS.ratings, {});
  return all[courseId] || 0;
}

export function setUserRating(courseId, stars) {
  const all = read(KEYS.ratings, {});
  all[courseId] = stars;
  write(KEYS.ratings, all);
}

// Blend the learner's own rating into the community average for display.
export function displayRating(course) {
  const mine = getUserRating(course.id);
  if (!mine) return { average: course.rating, count: course.ratingCount, mine: 0 };
  const count = course.ratingCount + 1;
  const average =
    (course.rating * course.ratingCount + mine) / count;
  return { average: Math.round(average * 10) / 10, count, mine };
}

// --- Study streak -----------------------------------------------------------

export function recordStudyDay(date = new Date()) {
  const days = new Set(read(KEYS.days, []));
  days.add(todayKey(date));
  write(KEYS.days, [...days]);
}

export function getStudyDays() {
  return read(KEYS.days, []);
}

// Consecutive days of study ending today (or yesterday, if the learner has
// not studied yet today — the streak is still alive until midnight).
export function currentStreak() {
  const days = new Set(getStudyDays());
  if (days.size === 0) return 0;
  const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// --- Cached catalogue -------------------------------------------------------

export function getCachedCatalog() {
  return read(KEYS.catalog, null);
}

export function setCachedCatalog(courses) {
  write(KEYS.catalog, { savedAt: Date.now(), courses });
}
