import { useEffect } from 'react';
import { Link, Outlet, RouterProvider, createBrowserRouter, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Browse from './components/Browse.jsx';
import CourseDetail from './components/CourseDetail.jsx';
import Player from './components/Player.jsx';
import MyList from './components/MyList.jsx';
import SearchPage from './components/SearchPage.jsx';
import Account from './components/Account.jsx';
import Login from './components/Login.jsx';
import Add from './components/Add.jsx';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

function Layout() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <Navbar />
      <Outlet />
      <footer className="site-footer">
        <p className="wordmark wordmark--small">
          Study<span>Top</span>
        </p>
        <p className="muted">
          Learn at your own pace — development, algorithms, security and
          networking, one lecture at a time.
        </p>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Browse</Link>
          <Link to="/my-list">My List</Link>
          <Link to="/search">Search</Link>
          <Link to="/account">Account</Link>
        </nav>
        <p className="muted footer-copy">Built by Bhavesh Sharma.</p>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <main className="page page--narrow">
      <h1>Page not found</h1>
      <p className="muted">That page does not exist — but the courses do.</p>
      <Link className="btn btn--primary" to="/">
        Back to Browse
      </Link>
    </main>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: '/', element: <Browse /> },
      { path: '/course/:id', element: <CourseDetail /> },
      { path: '/watch/:id', element: <Player /> },
      { path: '/my-list', element: <MyList /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/account', element: <Account /> },
      { path: '/login', element: <Login /> },
      { path: '/add', element: <Add /> },
      // Old route, kept working: /courses used to be the course list.
      { path: '/courses', element: <Browse /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
