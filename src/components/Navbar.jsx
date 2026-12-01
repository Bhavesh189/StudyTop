import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { currentStreak } from '../lib/store.js';
import { getProfile } from '../lib/api.js';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5s5.5 4.6 5.5 10a5.5 5.5 0 0 1-11 0c0-2.2 1-4 2.2-5.4.3 1.2 1 2.1 2 2.6C10.3 7 10.8 4.4 12 2.5z" />
    </svg>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [streak, setStreak] = useState(() => currentStreak());
  const navigate = useNavigate();

  // Re-read the streak when returning to the tab, so it updates after a
  // study session instead of only on a full reload.
  useEffect(() => {
    const onFocus = () => setStreak(currentStreak());
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // Best-effort session check: if the backend recognises the cookie,
    // show the Account link as the signed-in state. Failure just means
    // the nav shows "Sign in" — browsing never depends on it.
    let cancelled = false;
    getProfile()
      .then((profile) => {
        if (!cancelled) setSignedIn(Boolean(profile));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const q = query.trim();
    setMenuOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={`topbar${scrolled ? ' topbar--solid' : ''}${menuOpen ? ' topbar--open' : ''}`}>
      <Link to="/" className="wordmark" onClick={closeMenu}>
        Study<span>Top</span>
      </Link>

      <nav className="topbar-links" aria-label="Main">
        <NavLink to="/" end onClick={closeMenu}>
          Browse
        </NavLink>
        <NavLink to="/my-list" onClick={closeMenu}>
          My List
        </NavLink>
        <NavLink to="/account" onClick={closeMenu}>
          Account
        </NavLink>
      </nav>

      <div className="topbar-right">
        {streak > 0 && (
          <span className="streak-badge" title={`${streak}-day study streak`}>
            <FlameIcon />
            {streak} day{streak === 1 ? '' : 's'}
          </span>
        )}

        <form className="topbar-search" onSubmit={submitSearch} role="search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
          />
        </form>

        {signedIn ? (
          <Link to="/account" className="btn btn--ghost btn--small">
            My Account
          </Link>
        ) : (
          <Link to="/login" className="btn btn--ghost btn--small">
            Sign in
          </Link>
        )}

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile">
          <NavLink to="/" end onClick={closeMenu}>
            Browse
          </NavLink>
          <NavLink to="/my-list" onClick={closeMenu}>
            My List
          </NavLink>
          <NavLink to="/account" onClick={closeMenu}>
            Account
          </NavLink>
          <form className="topbar-search topbar-search--mobile" onSubmit={submitSearch} role="search">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses…"
              aria-label="Search courses"
            />
          </form>
        </nav>
      )}
    </header>
  );
}
