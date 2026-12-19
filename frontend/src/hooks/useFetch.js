import { useCallback, useEffect, useRef, useState } from "react";

export function useFetch(fetcher, { pollMs = 0, deps = [] } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  const requestId = useRef(0);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const load = useCallback(async (silent = false) => {
    const id = ++requestId.current;
    if (!silent) setLoading(true);
    try {
      const result = await fetcherRef.current();
      if (id !== requestId.current) return;
      setData(result);
      setError(null);
    } catch (err) {
      if (id !== requestId.current || err.name === "AbortError") return;
      setError(err);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch-on-mount: the setState calls happen inside load() after the request starts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    if (!pollMs) return undefined;
    const timer = setInterval(() => load(true), pollMs);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, pollMs, ...deps]);

  return { data, loading, error, refetch: () => load(true) };
}