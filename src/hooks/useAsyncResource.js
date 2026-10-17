import { useCallback, useEffect, useMemo, useState } from 'react';

/** A request belongs to its loader and refresh generation; stale results never replace current data. */
export function useAsyncResource(load, { enabled = true, initialData = null } = {}) {
  const [generation, setGeneration] = useState(0);
  const request = useMemo(() => ({ load, generation, enabled }), [load, generation, enabled]);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return;
      return load(controller.signal);
    }).then(data => {
      if (!controller.signal.aborted) setResult({ request, data, error: null });
    }, error => {
      if (!controller.signal.aborted) setResult({ request, data: initialData, error });
    });
    return () => controller.abort();
  }, [load, request, enabled, initialData]);
  const current = enabled && result?.request === request;
  const refresh = useCallback(() => setGeneration(value => value + 1), []);
  return {
    data: current ? result.data : initialData,
    error: current ? result.error : null,
    loading: enabled && !current,
    refresh,
  };
}
