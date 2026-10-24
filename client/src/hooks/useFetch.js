// ---------------------------------------------------------------------------
// useFetch.js
// Runs an async function when the component mounts (and whenever `deps`
// change) and returns { data, loading, error }. It ignores results that
// arrive after the component unmounted or the inputs changed, which avoids
// "old response overwrites new one" bugs when filters change quickly.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { errorMessage } from '../utils/format.js';

export default function useFetch(fetcher, deps = []) {
  // useState: the three pieces of request state
  const [state, setState] = useState({ data: null, loading: true, error: '' });

  // useEffect: start the request; the cleanup flag marks this request as stale
  useEffect(() => {
    let ignore = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fetcher()
      .then((data) => !ignore && setState({ data, loading: false, error: '' }))
      .catch((err) => !ignore && setState({ data: null, loading: false, error: errorMessage(err) }));
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
