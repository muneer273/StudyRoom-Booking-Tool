import { Link } from 'react-router';

/** Full-page status message, used for 403 and 404. */
export default function StatusPage({ code, title, children }) {
  return (
    <section className="status-page">
      <p className="status-code">{code}</p>
      <h1>{title}</h1>
      <p>{children}</p>
      <div className="d-flex gap-2 justify-content-center flex-wrap">
        <Link className="btn btn-ink" to="/sessions">See study sessions</Link>
        <Link className="btn btn-outline-ink" to="/">Front page</Link>
      </div>
    </section>
  );
}
