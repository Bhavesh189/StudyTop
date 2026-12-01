import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCourses } from '../lib/api.js';
import {
  getCompleted,
  getUserRating,
  inMyList,
  isLectureDone,
  nextLecture,
  progressPercent,
  setUserRating,
  toggleLecture,
  toggleMyList,
} from '../lib/store.js';
import { displayRating } from '../lib/store.js';
import { CourseCover } from './CourseCard.jsx';

function Stars({ value, onRate }) {
  return (
    <span className="stars" role="radiogroup" aria-label="Rate this course">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={`star-btn${value >= n ? ' star-btn--on' : ''}`}
          onClick={() => onRate(n)}
          aria-label={`Rate ${n} out of 5`}
          aria-checked={value === n}
          role="radio"
        >
          ★
        </button>
      ))}
    </span>
  );
}

// One course, in full: cover, description, your rating, your progress, and
// the lecture list with per-lecture completion.
export default function CourseDetail() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCourses().then(({ courses }) => {
      if (cancelled) return;
      const found = courses.find((c) => c.id === courseId);
      if (found) setCourse(found);
      else setNotFound(true);
    });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (notFound) {
    return (
      <main className="page page--narrow">
        <h1>Course not found</h1>
        <p className="muted">
          There is no course with that id. It may have been removed.
        </p>
        <Link className="btn btn--primary" to="/">
          Back to Browse
        </Link>
      </main>
    );
  }

  if (!course) {
    return (
      <main className="page page--narrow">
        <div className="skeleton-hero" aria-hidden="true" />
        <p className="muted">Loading course…</p>
      </main>
    );
  }

  const done = getCompleted(course.id);
  const percent = progressPercent(course.id, course.lectureCount);
  const started = done.length > 0;
  const finished = course.lectureCount > 0 && done.length >= course.lectureCount;
  const resumeAt = nextLecture(course.id, course.lectureCount);
  const saved = inMyList(course.id);
  const rating = displayRating(course);
  const myRating = getUserRating(course.id);

  function refresh() {
    setTick((t) => t + 1);
  }

  async function shareCourse() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API unavailable (older browser / non-secure context):
      // fall back to a selectable field the learner can copy by hand.
      const field = document.createElement('textarea');
      field.value = url;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="page page--detail">
      <button className="back-link" type="button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="detail-head">
        <CourseCover course={course} size="large" />
        <div className="detail-info">
          <p className="hero-kicker">
            {course.category} · {course.level}
          </p>
          <h1 className="detail-title">{course.name}</h1>
          <p className="detail-tagline">{course.tagline}</p>
          <p className="hero-meta">
            <span className="hero-rating">
              <span className="star star--filled" aria-hidden="true">★</span>
              {rating.average.toFixed(1)}
              <span className="muted"> ({rating.count} ratings)</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{course.lectureCount} lectures</span>
            <span aria-hidden="true">·</span>
            <span>Self-paced</span>
          </p>
          <p className="detail-desc">{course.description}</p>

          <div className="rate-row">
            <span>Your rating:</span>
            <Stars
              value={myRating}
              onRate={(n) => {
                setUserRating(course.id, n);
                refresh();
              }}
            />
            {myRating > 0 && (
              <span className="muted">You rated this {myRating} out of 5.</span>
            )}
          </div>

          {started && (
            <div className="hero-progress">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${percent}%` }} />
              </div>
              <span>
                {percent}% complete — {done.length} of {course.lectureCount} lectures done
              </span>
            </div>
          )}

          <div className="hero-actions">
            <Link
              className="btn btn--primary btn--large"
              to={`/watch/${course.id}?l=${resumeAt}`}
            >
              <span aria-hidden="true">▶</span>{' '}
              {finished
                ? 'Watch again'
                : started
                  ? `Resume — Lecture ${resumeAt + 1}`
                  : 'Start learning'}
            </Link>
            <button
              className="btn btn--outline btn--large"
              type="button"
              onClick={() => {
                toggleMyList(course.id);
                refresh();
              }}
              aria-pressed={saved}
            >
              {saved ? '✓ In My List' : '+ My List'}
            </button>
            <button
              className="btn btn--ghost btn--large"
              type="button"
              onClick={shareCourse}
            >
              {copied ? '✓ Link copied' : 'Share course'}
            </button>
          </div>
        </div>
      </div>

      <section className="lecture-section" aria-label="Lectures">
        <h2 className="row-title">Lectures</h2>
        {course.lectureCount === 0 ? (
          <p className="muted">
            Lecture videos for this course are loading from the course server.
            Please check back in a moment.
          </p>
        ) : (
          <ol className="lecture-list">
            {course.links.map((url, index) => (
              <li
                key={`${course.id}-${index}`}
                className={`lecture-row${isLectureDone(course.id, index) ? ' lecture-row--done' : ''}`}
              >
                <button
                  type="button"
                  className="lecture-row-main"
                  onClick={() => navigate(`/watch/${course.id}?l=${index}`)}
                >
                  <span className="lecture-no">{String(index + 1).padStart(2, '0')}</span>
                  <span className="lecture-name">Lecture {index + 1}</span>
                  <span className="lecture-play" aria-hidden="true">▶</span>
                </button>
                <button
                  type="button"
                  className="lecture-check"
                  onClick={() => {
                    toggleLecture(course.id, index);
                    refresh();
                  }}
                  aria-pressed={isLectureDone(course.id, index)}
                  aria-label={
                    isLectureDone(course.id, index)
                      ? `Mark Lecture ${index + 1} as not done`
                      : `Mark Lecture ${index + 1} as done`
                  }
                >
                  {isLectureDone(course.id, index) ? '✓ Done' : 'Mark done'}
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
