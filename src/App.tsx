import { lazy, Suspense, useEffect } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useStore } from './store/useStore';

const LoginView = lazy(() => import('./views/LoginView'));
const FeedView = lazy(() => import('./views/FeedView'));
const EventDetailView = lazy(() => import('./views/EventDetailView'));
const ProfileView = lazy(() => import('./views/ProfileView'));
const MyEventsView = lazy(() => import('./views/MyEventsView'));
const EventFormView = lazy(() => import('./views/EventFormView'));

const NotFound = () => (
  <div className="page">
    <div className="card">
      <h1>Page not found</h1>
      <Link to="/feed">Back to races</Link>
    </div>
  </div>
);

export default function App() {
  const init = useStore((s) => s.init);
  const ready = useStore((s) => s.ready);

  useEffect(() => {
    void init();
  }, [init]);

  if (!ready) return <p className="loading">Loading…</p>;

  return (
    <Suspense fallback={<p className="loading">Loading…</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/feed" replace />} />
          <Route path="/login" element={<LoginView />} />
          <Route path="/feed" element={<FeedView />} />
          <Route path="/events/:id" element={<EventDetailView />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfileView />} />
            <Route path="/my-events" element={<MyEventsView />} />
            <Route path="/events/new" element={<EventFormView />} />
            <Route path="/events/:id/edit" element={<EventFormView />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
