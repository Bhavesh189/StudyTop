import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getCompleted,
  inMyList,
  nextLecture,
  progressPercent,
  toggleMyList,
} from '../lib/store.js';
import { displayRating } from '../lib/store.js';

function Star({ filled }) {
  return (
    <span className={`star${filled ? ' star--filled' : ''}`} aria-hidden="true">
      ★
    </span>
  );
}

// The billboard at the top of Browse: one featured course, large, with a
// clear next step (start, or resume where the learner left off).
export default function Hero({ course }) {
  const [, setTick] = useState(0);
  if (!course) return null;

  const done = getCompleted(course.id).length;
  const percent = progressPercent(course.id, course.lectureCount);
  const started = done > 0;
  const resumeAt = nextLecture(course.id, course.lectureCount);
  const saved = inMyList(course.id);
  const rating = displayRating(course);

  function onToggleList() {
    toggleMyList(course.id);
    setTick((t) => t + 1);
  }

  return (
    <section
      className="hero"
      style={{ '--cover': course.accent, '--cover-soft': course.accentSoft }}
    >
      <div className="hero-cover" aria-hidden="true">
        <span className="hero-cover-letter">{course.name.charAt(0)}</span>
        <span className="hero-cover-no">Featured course</span>
      </div>

      <div className="hero-body">
        <p className="hero-kicker">
          {course.category} · {course.level}
        </p>
        <h1 className="hero-title">{course.name}</h1>
        <p className="hero-tagline">{course.tagline}</p>

        <p className="hero-meta">
          <span className="hero-rating" title={`${rating.average} out of 5 from ${rating.count} ratings`}>
            <Star filled />
            {rating.average.toFixed(1)}
            <span className="muted"> ({rating.count})</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{course.lectureCount} lectures</span>
          <span aria-hidden="true">·</span>
          <span>Self-paced</span>
        </p>

        {started && (
          <div className="hero-progress">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <span>
              {percent}% complete — {done} of {course.lectureCount} lectures done
            </span>
          </div>
        )}

        <div className="hero-actions">
          <Link
            className="btn btn--primary btn--large"
            to={`/watch/${course.id}?l=${resumeAt}`}
          >
            <span aria-hidden="true">▶</span>{' '}
            {started
              ? percent >= 100
                ? 'Watch again'
                : `Resume — Lecture ${resumeAt + 1}`
              : 'Start learning'}
          </Link>
          <Link className="btn btn--outline btn--large" to={`/course/${course.id}`}>
            More info
          </Link>
          <button
            className="btn btn--ghost btn--large"
            type="button"
            onClick={onToggleList}
            aria-pressed={saved}
          >
            {saved ? '✓ In My List' : '+ My List'}
          </button>
        </div>
      </div>
    </section>
  );
}
