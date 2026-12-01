import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCourses } from '../lib/api.js';
import { getMyList } from '../lib/store.js';
import CourseCard from './CourseCard.jsx';

export default function MyList() {
  const [courses, setCourses] = useState(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCourses().then(({ courses: list }) => {
      if (!cancelled) setCourses(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-render on focus so removing a course from My List elsewhere (or from
  // a card on this page) is reflected immediately.
  useEffect(() => {
    const onFocus = () => setTick((t) => t + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const saved = courses
    ? getMyList()
        .map((id) => courses.find((c) => c.id === id))
        .filter(Boolean)
    : [];

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="page-title">My List</h1>
        <p className="muted">
          Courses you saved for later. Your list lives on this device.
        </p>
      </header>

      {courses === null ? (
        <p className="muted">Loading your list…</p>
      ) : saved.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">Nothing saved yet</p>
          <p className="muted">
            When a course catches your eye, hit “+ My List” and it will wait
            for you here.
          </p>
          <Link className="btn btn--primary" to="/">
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="card-grid">
          {saved.map((course) => (
            <CourseCard key={course.key} course={course} />
          ))}
        </div>
      )}
    </main>
  );
}
