import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import StatusPage from './StatusPage.jsx';

/** Client-side authorisation: sends anonymous users to login, and blocks non-admins from admin pages.
 *  The API checks the same rules again; this only keeps the UI honest. */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <StatusPage code="403" title="You do not have access to this">
        Only administrators can manage rooms.
      </StatusPage>
    );
  }

  return children;
}
