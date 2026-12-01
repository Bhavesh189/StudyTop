import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../lib/api.js';

// Admin tools: add a new course, or append lectures to an existing one.
// Both endpoints are admin-only on the backend (the session must belong to
// the admin account), so a signed-out or non-admin visitor gets a refusal
// from the server, not from this page.
function toEmbedUrl(raw) {
  const value = raw.trim();
  if (!value) return '';
  if (value.includes('/embed/')) return value;
  const match = value.match(/[?&]v=([\w-]{6,})/) || value.match(/youtu\.be\/([\w-]{6,})/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  return value;
}

export default function Add() {
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState('');
  const [linksText, setLinksText] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);

  const [appendId, setAppendId] = useState('');
  const [appendLinksText, setAppendLinksText] = useState('');
  const [appendMessage, setAppendMessage] = useState(null);
  const [appendBusy, setAppendBusy] = useState(false);

  function parseLinks(text) {
    return text
      .split('\n')
      .map(toEmbedUrl)
      .filter(Boolean);
  }

  async function submitNewCourse(event) {
    event.preventDefault();
    setMessage(null);
    const links = parseLinks(linksText);
    if (links.length === 0) {
      setMessage({ ok: false, text: 'Add at least one lecture link.' });
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('name', name.trim());
      form.append('id', courseId.trim());
      form.append('nLecture', String(links.length));
      form.append('link', JSON.stringify(links));
      if (image) form.append('image', image);
      const res = await fetch(`${API_BASE}/addC`, {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.a !== 'n') {
        setMessage({ ok: true, text: `“${name.trim()}” was added with ${links.length} lectures.` });
        setName('');
        setCourseId('');
        setLinksText('');
        setImage(null);
      } else {
        setMessage({
          ok: false,
          text: 'The course was not added. This page is admin-only — make sure you are signed in as the admin.',
        });
      }
    } catch {
      setMessage({ ok: false, text: 'The server did not respond. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function submitAppend(event) {
    event.preventDefault();
    setAppendMessage(null);
    const newLinks = parseLinks(appendLinksText);
    if (newLinks.length === 0) {
      setAppendMessage({ ok: false, text: 'Add at least one lecture link.' });
      return;
    }
    setAppendBusy(true);
    try {
      const res = await fetch(`${API_BASE}/appendC`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: appendId.trim(), newLinks }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.a !== 'n') {
        setAppendMessage({ ok: true, text: `${newLinks.length} lecture(s) added to course ${appendId.trim()}.` });
        setAppendId('');
        setAppendLinksText('');
      } else {
        setAppendMessage({
          ok: false,
          text: 'The lectures were not added. This page is admin-only — make sure you are signed in as the admin.',
        });
      }
    } catch {
      setAppendMessage({ ok: false, text: 'The server did not respond. Please try again.' });
    } finally {
      setAppendBusy(false);
    }
  }

  return (
    <main className="page page--narrow">
      <h1 className="page-title">Add a course</h1>
      <p className="muted">
        Admin only. New courses appear on Browse as soon as they are saved.
      </p>

      <section className="panel">
        <h2 className="panel-title">New course</h2>
        <form className="form-stack" onSubmit={submitNewCourse}>
          <label>
            <span>Course name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Python for Data Analysis"
              required
            />
          </label>
          <label>
            <span>Course id (a number not used by another course)</span>
            <input
              type="number"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              placeholder="e.g. 7"
              required
            />
          </label>
          <label>
            <span>Cover image (optional)</span>
            <span className="file-picker">
              <span className="btn btn--outline btn--small">Choose image</span>
              <span className="file-picker-name">
                {image ? image.name : 'No file chosen'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="file-picker-input"
                aria-label="Cover image"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
            </span>
          </label>
          <label>
            <span>Lecture links — one YouTube link per line</span>
            <textarea
              value={linksText}
              onChange={(e) => setLinksText(e.target.value)}
              placeholder={'https://www.youtube.com/watch?v=…\nhttps://www.youtube.com/watch?v=…'}
              rows={6}
              required
            />
          </label>
          {message && (
            <p className={`form-note${message.ok ? ' form-note--ok' : ' form-note--bad'}`} role="status">
              {message.text}
            </p>
          )}
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Add course'}
          </button>
        </form>
      </section>

      <section className="panel">
        <h2 className="panel-title">Add lectures to an existing course</h2>
        <form className="form-stack" onSubmit={submitAppend}>
          <label>
            <span>Course id</span>
            <input
              type="number"
              value={appendId}
              onChange={(e) => setAppendId(e.target.value)}
              placeholder="e.g. 2"
              required
            />
          </label>
          <label>
            <span>New lecture links — one YouTube link per line</span>
            <textarea
              value={appendLinksText}
              onChange={(e) => setAppendLinksText(e.target.value)}
              placeholder={'https://www.youtube.com/watch?v=…'}
              rows={4}
              required
            />
          </label>
          {appendMessage && (
            <p className={`form-note${appendMessage.ok ? ' form-note--ok' : ' form-note--bad'}`} role="status">
              {appendMessage.text}
            </p>
          )}
          <button className="btn btn--primary" type="submit" disabled={appendBusy}>
            {appendBusy ? 'Saving…' : 'Add lectures'}
          </button>
        </form>
      </section>

      <p className="muted">
        <Link to="/">← Back to Browse</Link>
      </p>
    </main>
  );
}
