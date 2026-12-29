import StatusPage from '../components/StatusPage.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <StatusPage code="404" title="This page does not exist">
      The session or room may have been deleted, or the link is wrong.
    </StatusPage>
  );
}
