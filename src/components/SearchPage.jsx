import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchCourses } from '../lib/api.js';
import CourseCard from './CourseCard.jsx';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [courses, setCourses] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchCourses().then(({ courses: list }) => {
      if (!cancelled) setCourses(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => {
    if (!courses) return [];
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      [c.name, c.category, c.tagline, c.description, c.level]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [courses, query]);

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="page-title">Search</h1>
        <form
          className="search-form"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const value = e.target.value;
              setSearchParams(value ? { q: value } : {}, { replace: true });
            }}
            placeholder="Try “DSA”, “React” or “security”…"
            aria-label="Search courses"
            autoFocus
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => setSearchParams({}, { replace: true })}
            >
              ✕
            </button>
          )}
        </form>
      </header>

      {courses === null ? (
        <p className="muted">Searching…</p>
      ) : query.trim() === '' ? (
        <div>
          <p className="muted">All courses:</p>
          <div className="card-grid">
            {courses.map((course) => (
              <CourseCard key={course.key} course={course} />
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">
            No courses match “{query.trim()}”
          </p>
          <p className="muted">
            Try a broader word — a subject, a technology or a category.
          </p>
          <Link className="btn btn--primary" to="/">
            Browse all courses
          </Link>
        </div>
      ) : (
        <div>
          <p className="muted">
            {results.length} result{results.length === 1 ? '' : 's'} for “
            {query.trim()}”
          </p>
          <div className="card-grid">
            {results.map((course) => (
              <CourseCard key={course.key} course={course} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
