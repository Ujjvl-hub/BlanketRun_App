import { useCallback, useEffect, useRef, useState } from "react";

// Runs an AI call on demand. Returns the result, or null if it failed (error is stored).
export function useAiAction(action) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const actionRef = useRef(action);

  useEffect(() => {
    actionRef.current = action;
  });

  const run = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await actionRef.current(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, run, reset };
}
