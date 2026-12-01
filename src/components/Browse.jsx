import { useEffect, useMemo, useState } from 'react';
import { fetchCourses } from '../lib/api.js';
import { CATEGORIES, FEATURED_ID } from '../lib/catalog.js';
import { getCompleted, getMyList } from '../lib/store.js';
import Hero from './Hero.jsx';
import CourseRow from './CourseRow.jsx';

function SkeletonRow({ title }) {
  return (
    <section className="row" aria-label={title}>
      <h2 className="row-title">{title}</h2>
      <div className="row-strip">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-card" aria-hidden="true" />
        ))}
      </div>
    </section>
  );
}

// The home page: a featured billboard, then rows — Continue Watching first
// (when there is anything to continue), then Top Rated, then one row per
// category, then My List.
export default function Browse() {
  const [courses, setCourses] = useState(null);
  const [source, setSource] = useState('live');
  const [level, setLevel] = useState('All');
  const [, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCourses().then(({ courses: list, source: src }) => {
      if (!cancelled) {
        setCourses(list);
        setSource(src);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-render when returning from a detail/player page so progress bars and
  // My List state are fresh.
  useEffect(() => {
    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const rows = useMemo(() => {
    if (!courses) return null;
    const byId = new Map(courses.map((c) => [c.id, c]));
    const inProgress = courses.filter(
      (c) => getCompleted(c.id).length > 0 && getCompleted(c.id).length < c.lectureCount,
    );
    const myList = getMyList()
      .map((id) => byId.get(id))
      .filter(Boolean);
    // The level filter applies to the catalogue rows (Top Rated + categories).
    // Continue Watching and My List are yours, so they are never filtered out.
    const visible =
      level === 'All' ? courses : courses.filter((c) => c.level === level);
    const topRated = [...visible].sort((a, b) => b.rating - a.rating);
    const byCategory = CATEGORIES.map((category) => ({
      title: category,
      courses: visible.filter((c) => c.category === category),
    })).filter((row) => row.courses.length > 0);
    const featured =
      byId.get(FEATURED_ID) || topRated[0] || courses[0] || null;
    return { inProgress, myList, topRated, byCategory, featured };
  }, [courses, level]);

  if (!courses || !rows) {
    return (
      <main className="page">
        <div className="skeleton-hero" aria-hidden="true" />
        <SkeletonRow title="Loading courses…" />
        <SkeletonRow title="" />
      </main>
    );
  }

  return (
    <main className="page page--browse">
      <Hero course={rows.featured} />

      {source !== 'live' && (
        <p className="notice" role="status">
          {source === 'cache'
            ? 'Showing your saved copy of the catalogue — the course server is waking up. Videos will play from the live server once it responds.'
            : 'The course server is not reachable right now, so this is the offline catalogue. Videos will appear once the server is back.'}
        </p>
      )}

      {rows.inProgress.length > 0 && (
        <CourseRow
          title="Continue Watching"
          subtitle="Pick up right where you left off."
          courses={rows.inProgress}
        />
      )}

      <div className="level-filter" role="group" aria-label="Filter by level">
        <span className="level-filter-label">Level:</span>
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => (
          <button
            key={l}
            type="button"
            className={level === l ? 'active' : ''}
            aria-pressed={level === l}
            onClick={() => setLevel(l)}
          >
            {l}
          </button>
        ))}
      </div>

      <CourseRow
        title="Top Rated"
        subtitle="The courses learners rate highest."
        courses={rows.topRated}
      />

      {rows.byCategory.map((row) => (
        <CourseRow key={row.title} title={row.title} courses={row.courses} />
      ))}

      {rows.myList.length > 0 && (
        <CourseRow
          title="My List"
          subtitle="Courses you saved for later."
          courses={rows.myList}
        />
      )}
    </main>
  );
}
