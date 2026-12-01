import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { fetchCourses } from '../lib/api.js';
import {
  getCompleted,
  isLectureDone,
  progressPercent,
  toggleLecture,
} from '../lib/store.js';

const DOCANA_URL = 'https://bhavesh189.github.io/DocAna/';

// The watch page: video player on the left, lecture list on the right.
// Finishing a lecture is one click, and it feeds the progress bar, the
// Continue Watching row and the study streak.
export default function Player() {
  const { id } = useParams();
  const courseId = Number(id);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [noVideos, setNoVideos] = useState(false);
  const [tab, setTab] = useState('lectures');
  const [, setTick] = useState(0);

  const requested = Number(searchParams.get('l') || 0);

  useEffect(() => {
    let cancelled = false;
    fetchCourses().then(({ courses }) => {
      if (cancelled) return;
      const found = courses.find((c) => c.id === courseId);
      if (!found) setNotFound(true);
      else if (!found.links || found.links.length === 0) setNoVideos(true);
      else setCourse(found);
    });
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (notFound) {
    return (
      <main className="page page--narrow">
        <h1>Course not found</h1>
        <p className="muted">There is no course with that id.</p>
        <Link className="btn btn--primary" to="/">
          Back to Browse
        </Link>
      </main>
    );
  }

  if (noVideos) {
    return (
      <main className="page page--narrow">
        <h1>Videos are not available right now</h1>
        <p className="muted">
          The course server did not return any video links for this course.
          It usually just needs a moment to wake up — please try again shortly.
        </p>
        <button className="btn btn--primary" type="button" onClick={() => window.location.reload()}>
          Try again
        </button>{' '}
        <Link className="btn btn--ghost" to="/">
          Back to Browse
        </Link>
      </main>
    );
  }

  if (!course) {
    return (
      <main className="page page--narrow">
        <div className="skeleton-player" aria-hidden="true" />
        <p className="muted">Loading lecture…</p>
      </main>
    );
  }

  const total = course.links.length;
  const index = Number.isFinite(requested) && requested >= 0 && requested < total ? requested : 0;
  const done = isLectureDone(course.id, index);
  const percent = progressPercent(course.id, total);
  const doneCount = getCompleted(course.id).length;
  const hasNext = index + 1 < total;

  function goTo(i) {
    setSearchParams({ l: String(i) });
    window.scrollTo({ top: 0 });
  }

  function markDone() {
    toggleLecture(course.id, index);
    setTick((t) => t + 1);
  }

  return (
    <main className="page page--watch">
      <div className="watch-top">
        <button className="back-link" type="button" onClick={() => navigate(`/course/${course.id}`)}>
          ← {course.name}
        </button>
        <span className="watch-progress-label">
          {doneCount} of {total} lectures done · {percent}%
        </span>
      </div>

      <div className="watch-layout">
        <section className="watch-main">
          <div className="player-frame">
            <iframe
              key={`${course.id}-${index}`}
              src={course.links[index]}
              title={`${course.name} — Lecture ${index + 1}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="watch-under">
            <div>
              <h1 className="watch-title">
                Lecture {index + 1} <span className="muted">of {total}</span>
              </h1>
              <p className="muted">
                {course.name} — watch the lecture, try it yourself, then mark
                it done and move on.
              </p>
            </div>
            <div className="watch-actions">
              <button
                className={`btn ${done ? 'btn--saved' : 'btn--primary'}`}
                type="button"
                onClick={markDone}
                aria-pressed={done}
              >
                {done ? '✓ Completed' : 'Mark as complete'}
              </button>
              {hasNext && (
                <button className="btn btn--outline" type="button" onClick={() => goTo(index + 1)}>
                  Next lecture →
                </button>
              )}
            </div>
          </div>

          <div className="progress-track watch-progress-track">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>

          <div className="watch-tabs" role="tablist" aria-label="More">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'lectures'}
              className={tab === 'lectures' ? 'active' : ''}
              onClick={() => setTab('lectures')}
            >
              About this course
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'qna'}
              className={tab === 'qna' ? 'active' : ''}
              onClick={() => setTab('qna')}
            >
              Ask DocAna (AI assistant)
            </button>
          </div>

          {tab === 'lectures' && (
            <p className="watch-about">{course.description}</p>
          )}
          {tab === 'qna' && (
            <div className="docana-frame">
              <iframe src={DOCANA_URL} title="DocAna — AI study assistant" />
            </div>
          )}
        </section>

        <aside className="watch-side" aria-label="Lecture list">
          <h2 className="row-title">Course content</h2>
          <p className="muted">
            {total} lectures · {doneCount} done
          </p>
          <ol className="lecture-list lecture-list--compact">
            {course.links.map((url, i) => (
              <li
                key={`${course.id}-${i}`}
                className={`lecture-row${i === index ? ' lecture-row--playing' : ''}${isLectureDone(course.id, i) ? ' lecture-row--done' : ''}`}
              >
                <button type="button" className="lecture-row-main" onClick={() => goTo(i)}>
                  <span className="lecture-no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="lecture-name">Lecture {i + 1}</span>
                  <span className="lecture-state" aria-hidden="true">
                    {isLectureDone(course.id, i) ? '✓' : i === index ? '▶' : ''}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}
