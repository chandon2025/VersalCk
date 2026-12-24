import { useCallback, useEffect, useState } from 'react';
export default function useFetch(fn, deps = []) {
  const [state, set] = useState({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set((s) => ({ ...s, loading: true, error: null }));
    fn().then((r) => live && set({ res: r, loading: false }))
      .catch((e) => live && set({ error: e.message, loading: false }));
    return () => { live = false; };
  }, [...deps, tick]);
  return { ...state, data: state.res?.data, reload: useCallback(() => setTick((t) => t + 1), []) };
}
