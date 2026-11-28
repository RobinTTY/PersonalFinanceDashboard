import { FieldPolicy } from '@apollo/client';

/**
 * Reads dates without a time (e.g. "2026-11-13") as the start of that day in the local time zone. `new Date()`
 * would read them as UTC, which is the previous day west of UTC.
 */
export const dateTypePolicy: FieldPolicy<Date, string | Date> = {
  merge: (_, incoming) => {
    if (typeof incoming !== 'string') {
      return incoming;
    }

    const [year, month, day] = incoming.split('-').map(Number);
    return new Date(year, month - 1, day);
  },
};
