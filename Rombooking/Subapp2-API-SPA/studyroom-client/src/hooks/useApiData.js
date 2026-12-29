import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data with a service function and tracks loading and error state.
 * Re-runs when the values in `deps` change. Ignores results that arrive after the component changed.
 */
export function useApiData(loader, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: null }));

    loader()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
    // The caller decides when to reload by listing its dependencies
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const setData = useCallback((data) => setState((current) => ({ ...current, data })), []);

  return { ...state, reload, setData };
}
