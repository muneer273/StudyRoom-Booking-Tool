import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import SessionDetailsPage from './pages/SessionDetailsPage.jsx';
import SessionCreatePage from './pages/SessionCreatePage.jsx';
import SessionEditPage from './pages/SessionEditPage.jsx';
import RoomsPage from './pages/RoomsPage.jsx';
import RoomDetailsPage from './pages/RoomDetailsPage.jsx';
import RoomFormPage from './pages/RoomFormPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/** All routes of the single-page app. ProtectedRoute guards pages that need login (or admin). */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />

        <Route path="sessions" element={<SessionsPage />} />
        <Route path="sessions/new" element={<ProtectedRoute><SessionCreatePage /></ProtectedRoute>} />
        <Route path="sessions/:id" element={<SessionDetailsPage />} />
        <Route path="sessions/:id/edit" element={<ProtectedRoute><SessionEditPage /></ProtectedRoute>} />

        <Route path="rooms" element={<RoomsPage />} />
        <Route path="rooms/new" element={<ProtectedRoute adminOnly><RoomFormPage /></ProtectedRoute>} />
        <Route path="rooms/:id" element={<RoomDetailsPage />} />
        <Route path="rooms/:id/edit" element={<ProtectedRoute adminOnly><RoomFormPage /></ProtectedRoute>} />

        <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
