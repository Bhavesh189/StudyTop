import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getCompleted,
  inMyList,
  nextLecture,
  progressPercent,
  toggleMyList,
} from '../lib/store.js';
import { displayRating } from '../lib/store.js';

// The course cover. No stock photos, no generated thumbnails: a typographic
// cover in the course's own colour, with its initial and a catalogue number.
// It always loads, it always matches the site, and it looks deliberate.
export function CourseCover({ course, size = 'medium' }) {
  return (
    <div
      className={`cover cover--${size}`}
      style={{ '--cover': course.accent, '--cover-soft': course.accentSoft }}
      aria-hidden="true"
    >
      <span className="cover-letter">{course.name.charAt(0)}</span>
      <span className="cover-no">
        {String(course.id).padStart(2, '0')} · {course.category}
      </span>
      <span className="cover-rule" />
    </div>
  );
}

export default function CourseCard({ course }) {
  const navigate = useNavigate();
  const [, setTick] = useState(0);

  const done = getCompleted(course.id).length;
  const percent = progressPercent(course.id, course.lectureCount);
  const started = done > 0;
  const saved = inMyList(course.id);
  const rating = displayRating(course);

  function onToggleList(event) {
    event.stopPropagation();
    event.preventDefault();
    toggleMyList(course.id);
    setTick((t) => t + 1);
  }

  function onPlay(event) {
    event.stopPropagation();
    event.preventDefault();
    navigate(`/watch/${course.id}?l=${nextLecture(course.id, course.lectureCount)}`);
  }

  return (
    <article
      className="course-card"
      onClick={() => navigate(`/course/${course.id}`)}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/course/${course.id}`);
      }}
      aria-label={`${course.name}, ${course.lectureCount} lectures`}
    >
      <Link
        to={`/course/${course.id}`}
        className="course-card-cover"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CourseCover course={course} />
        <span className="course-card-play" onClick={onPlay} title="Play">
          ▶
        </span>
      </Link>

      <div className="course-card-body">
        <h3 className="course-card-title">
          <Link to={`/course/${course.id}`}>{course.name}</Link>
        </h3>
        <p className="course-card-meta">
          {course.lectureCount} lectures · {course.level}
        </p>
        <p className="course-card-rating">
          <span className="star star--filled" aria-hidden="true">★</span>
          {rating.average.toFixed(1)}
          <span className="muted"> ({rating.count})</span>
        </p>

        {started && (
          <div className="course-card-progress">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <span>{percent}% complete</span>
          </div>
        )}

        <button
          className={`btn btn--small ${saved ? 'btn--saved' : 'btn--ghost'}`}
          type="button"
          onClick={onToggleList}
          aria-pressed={saved}
        >
          {saved ? '✓ In My List' : '+ My List'}
        </button>
      </div>
    </article>
  );
}
