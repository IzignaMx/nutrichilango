import { useEffect, useReducer } from 'react';

// Actualiza la vista al vencer la evidencia, sin volver a consultar la fuente.
export function useRefreshAt(timestamp: number) {
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    if (!Number.isFinite(timestamp)) return;
    const timer = window.setTimeout(refresh, Math.max(0, timestamp - Date.now()));
    return () => window.clearTimeout(timer);
  }, [timestamp]);
}
