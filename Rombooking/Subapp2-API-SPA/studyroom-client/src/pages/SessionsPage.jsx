import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { sessionService } from '../services/sessionService.js';
import { roomService } from '../services/roomService.js';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import SessionList from '../components/SessionList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { plural } from '../utils/format.js';

const EMPTY_FILTERS = { search: '', building: '', roomId: '', date: '', onlyAvailable: false, includeFinished: false };

/** Reads the filters from the URL, so a filtered list can be bookmarked or shared. */
function filtersFromParams(params) {
  return {
    search: params.get('search') ?? '',
    building: params.get('building') ?? '',
    roomId: params.get('roomId') ?? '',
    date: params.get('date') ?? '',
    onlyAvailable: params.get('onlyAvailable') === 'true',
    includeFinished: params.get('includeFinished') === 'true',
  };
}

export default function SessionsPage() {
  useDocumentTitle('Study sessions');
  const [params, setParams] = useSearchParams();
  const applied = useMemo(() => filtersFromParams(params), [params]);
  const [form, setForm] = useState(applied);

  const queryKey = params.toString();
  // Keep the form in sync when the URL changes (back/forward, links with ?search=...)
  useEffect(() => setForm(applied), [applied]);
  const sessions = useApiData(() => sessionService.getAll(applied), [queryKey]);
  const rooms = useApiData(() => roomService.getAll(), []);

  const buildings = useMemo(
    () => [...new Set((rooms.data ?? []).map((r) => r.building))].sort(),
    [rooms.data],
  );
  const hasActiveFilters = Object.entries(applied).some(([key, value]) => value !== EMPTY_FILTERS[key]);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  function applyFilters(event) {
    event.preventDefault();
    const next = {};
    for (const [key, value] of Object.entries(form)) {
      if (value !== '' && value !== false) next[key] = String(value);
    }
    setParams(next);
  }

  function clearFilters() {
    setForm(EMPTY_FILTERS);
    setParams({});
  }

  const list = sessions.data ?? [];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Study sessions</h1>
          <p className="text-muted mb-0">Find a group for your course, or book a room for a new one.</p>
        </div>
        <Link className="btn btn-signal" to="/sessions/new"><i className="bi bi-plus-lg me-1" />Book a room</Link>
      </div>

      <form className="filter-panel" role="search" aria-label="Filter study sessions" onSubmit={applyFilters}>
        <div className="row g-3 align-items-end">
          <div className="col-lg-4 col-md-6">
            <label htmlFor="search" className="form-label">Course, subject or topic</label>
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input id="search" className="form-control" placeholder="e.g. ITPE3200" value={form.search} onChange={update('search')} />
            </div>
          </div>
          <div className="col-lg-2 col-md-6">
            <label htmlFor="building" className="form-label">Building</label>
            <select id="building" className="form-select" value={form.building} onChange={update('building')}>
              <option value="">All buildings</option>
              {buildings.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="col-lg-3 col-md-6">
            <label htmlFor="roomId" className="form-label">Room</label>
            <select id="roomId" className="form-select" value={form.roomId} onChange={update('roomId')}>
              <option value="">All rooms</option>
              {(rooms.data ?? []).map((r) => <option key={r.roomId} value={r.roomId}>{r.name}</option>)}
            </select>
          </div>
          <div className="col-lg-3 col-md-6">
            <label htmlFor="date" className="form-label">Date</label>
            <input id="date" type="date" className="form-control" value={form.date} onChange={update('date')} />
          </div>
          <div className="col-12 filter-row">
            <div className="form-check">
              <input id="onlyAvailable" type="checkbox" className="form-check-input" checked={form.onlyAvailable} onChange={update('onlyAvailable')} />
              <label htmlFor="onlyAvailable" className="form-check-label">Only sessions with free spots</label>
            </div>
            <div className="form-check">
              <input id="includeFinished" type="checkbox" className="form-check-input" checked={form.includeFinished} onChange={update('includeFinished')} />
              <label htmlFor="includeFinished" className="form-check-label">Include finished sessions</label>
            </div>
            <div className="filter-buttons">
              <button type="submit" className="btn btn-ink"><i className="bi bi-funnel me-1" />Apply filters</button>
              {hasActiveFilters && <button type="button" className="btn btn-outline-ink" onClick={clearFilters}>Clear</button>}
            </div>
          </div>
        </div>
      </form>

      {sessions.loading && <Loading text="Loading sessions…" />}
      <ErrorBox error={sessions.error} onRetry={sessions.reload} />

      {!sessions.loading && !sessions.error && (
        list.length > 0 ? (
          <>
            <p className="result-count">
              {plural(list.length, 'session', 'sessions')} {hasActiveFilters ? 'match your filters' : 'coming up'}
            </p>
            <SessionList sessions={list} />
          </>
        ) : hasActiveFilters ? (
          <EmptyState icon="bi-search" text="No sessions match your filters. Try removing a filter, or start a group yourself.">
            <button type="button" className="btn btn-outline-ink" onClick={clearFilters}>Clear filters</button>
            <Link className="btn btn-ink" to="/sessions/new">Book a room</Link>
          </EmptyState>
        ) : (
          <EmptyState text="No sessions are booked yet. Book a room and others can join you.">
            <Link className="btn btn-ink" to="/sessions/new">Book a room</Link>
          </EmptyState>
        )
      )}
    </>
  );
}
