import { useEffect, useState } from 'react';

/** Consulta `fn` cada `ms` milisegundos. Más adelante se sustituye por suscripción a Firebase. */
export function usePolling(fn, ms) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let vivo = true;
    const run = () =>
      fn().then(
        (data) => vivo && setState({ data, error: null, loading: false }),
        (error) => vivo && setState((s) => ({ ...s, error, loading: false })),
      );
    run();
    const id = setInterval(run, ms);
    return () => { vivo = false; clearInterval(id); };
  }, [fn, ms]);
  return state;
}
