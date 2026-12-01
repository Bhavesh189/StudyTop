import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCourses, getProfile, logout, verifyCertificate } from '../lib/api.js';
import {
  coursesStarted,
  currentStreak,
  getMyList,
  getStudyDays,
  nextLecture,
  progressPercent,
  totalLecturesDone,
} from '../lib/store.js';

function lastSevenDays() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// The learner dashboard: profile (from the backend session, when signed
// in), study stats from local progress, the 7-day activity strip, the
// in-progress list, and the public certificate checker.
export default function Account() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [profileState, setProfileState] = useState('loading'); // loading | signed-in | signed-out
  const [courses, setCourses] = useState([]);
  const [certId, setCertId] = useState('');
  const [certResult, setCertResult] = useState(null); // { ok, data } | { ok: false, message }
  const [certChecking, setCertChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getProfile()
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setProfile(data);
          setProfileState('signed-in');
        } else {
          setProfileState('signed-out');
        }
      })
      .catch(() => {
        if (!cancelled) setProfileState('signed-out');
      });
    fetchCourses().then(({ courses: list }) => {
      if (!cancelled) setCourses(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const streak = currentStreak();
  const studiedDays = new Set(getStudyDays());
  const inProgress = courses
    .map((c) => ({
      course: c,
      percent: progressPercent(c.id, c.lectureCount),
    }))
    .filter((row) => row.percent > 0)
    .sort((a, b) => b.percent - a.percent);

  async function onVerify(event) {
    event.preventDefault();
    if (!certId.trim()) return;
    setCertChecking(true);
    setCertResult(null);
    try {
      const data = await verifyCertificate(certId);
      if (data) setCertResult({ ok: true, data });
      else setCertResult({ ok: false, message: 'No certificate with that id was found.' });
    } catch {
      setCertResult({ ok: false, message: 'The certificate service did not respond. Please try again.' });
    } finally {
      setCertChecking(false);
    }
  }

  async function onLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="page-title">Your Account</h1>
        <p className="muted">Your learning, in one place.</p>
      </header>

      <section className="account-grid">
        <div className="panel">
          <h2 className="panel-title">Profile</h2>
          {profileState === 'loading' && <p className="muted">Checking your session…</p>}
          {profileState === 'signed-out' && (
            <div>
              <p className="muted">
                You are browsing as a guest. Sign in to keep your account,
                request certificates and use the admin tools.
              </p>
              <Link className="btn btn--primary" to="/login">
                Sign in
              </Link>
            </div>
          )}
          {profileState === 'signed-in' && (
            <div>
              <p className="profile-name">{profile?.name || 'Learner'}</p>
              {profile?.email && <p className="muted">{profile.email}</p>}
              <div className="panel-actions">
                <button className="btn btn--ghost" type="button" onClick={onLogout}>
                  Sign out
                </button>
                <Link className="btn btn--ghost" to="/add">
                  Add a course (admin)
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="panel">
          <h2 className="panel-title">This week</h2>
          <div className="week-strip" aria-label="Study activity, last 7 days">
            {lastSevenDays().map((date) => {
              const studied = studiedDays.has(dayKey(date));
              return (
                <div key={dayKey(date)} className="week-day">
                  <span className={`week-dot${studied ? ' week-dot--done' : ''}`} title={studied ? `Studied on ${dayKey(date)}` : `No study on ${dayKey(date)}`} />
                  <span>{WEEKDAY[date.getDay()]}</span>
                </div>
              );
            })}
          </div>
          <p className="stat-line">
            <strong>{streak}</strong> day{streak === 1 ? '' : 's'} in a row —{' '}
            {streak > 0
              ? 'keep the chain going with one lecture today.'
              : 'finish one lecture today to start a streak.'}
          </p>
        </div>
      </section>

      <section className="stats-row" aria-label="Learning statistics">
        <div className="stat-card">
          <span className="stat-number">{totalLecturesDone()}</span>
          <span className="stat-label">Lectures completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{coursesStarted()}</span>
          <span className="stat-label">Courses started</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{getMyList().length}</span>
          <span className="stat-label">Saved in My List</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{streak}</span>
          <span className="stat-label">Day streak</span>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Your progress</h2>
        {inProgress.length === 0 ? (
          <p className="muted">
            Nothing in progress yet. Start any course and it will show up here
            with a resume button.
          </p>
        ) : (
          <ul className="progress-list">
            {inProgress.map(({ course, percent }) => (
              <li key={course.key} className="progress-row">
                <div className="progress-row-info">
                  <Link to={`/course/${course.id}`} className="progress-row-name">
                    {course.name}
                  </Link>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                </div>
                <span className="progress-row-pct">{percent}%</span>
                <Link
                  className="btn btn--small btn--outline"
                  to={
                    percent >= 100
                      ? `/course/${course.id}`
                      : `/watch/${course.id}?l=${nextLecture(course.id, course.lectureCount)}`
                  }
                >
                  {percent >= 100 ? 'Review' : 'Resume'}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2 className="panel-title">Verify a certificate</h2>
        <p className="muted">
          Every StudyTop certificate carries a unique id. Paste it here to
          check it against the official record.
        </p>
        <form className="verify-form" onSubmit={onVerify}>
          <input
            type="text"
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            placeholder="Certificate id, e.g. ST-2026-0001"
            aria-label="Certificate id"
          />
          <button className="btn btn--primary" type="submit" disabled={certChecking}>
            {certChecking ? 'Checking…' : 'Verify'}
          </button>
        </form>
        {certResult && certResult.ok && (
          <p className="verify-result verify-result--ok" role="status">
            ✓ Certificate found
            {certResult.data?.name ? ` — issued to ${certResult.data.name}` : ''}
            {certResult.data?.course ? ` for ${certResult.data.course}` : ''}.
          </p>
        )}
        {certResult && !certResult.ok && (
          <p className="verify-result verify-result--bad" role="status">
            {certResult.message}
          </p>
        )}
      </section>
    </main>
  );
}
