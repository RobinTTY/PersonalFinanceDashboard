const STORAGE_KEY = 'pendingGoCardlessAuth';

/** An authentication the user started at their bank, which the add account flow continues once they're back. */
export interface PendingAuthState {
  authenticationId: string;
  authenticationLink: string;
}

function isPendingAuthState(value: unknown): value is PendingAuthState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { authenticationId, authenticationLink } = value as Record<string, unknown>;
  return typeof authenticationId === 'string' && typeof authenticationLink === 'string';
}

/**
 * Keeps the pending authentication while the user authenticates at their bank, since returning from it may load
 * the app anew. Storage that can't be used (e.g. blocked by the browser) only loses this handoff.
 */
export const pendingAuthStorage = {
  /** Returns the stored authentication, or `undefined` if there's none or it isn't valid. */
  read(): PendingAuthState | undefined {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) {
        return undefined;
      }
      const value: unknown = JSON.parse(stored);
      return isPendingAuthState(value) ? value : undefined;
    } catch {
      return undefined;
    }
  },

  write(state: PendingAuthState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The flow continues without the handoff
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing could have been stored either
    }
  },
};
