import { useEffect, useState } from 'react';

/**
 * Returns the current time, updated at the given interval so times shown relative to it stay current.
 * @param intervalMs How often the time is updated, in milliseconds.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs]);

  return now;
}
