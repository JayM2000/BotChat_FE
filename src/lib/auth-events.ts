// Callback signature for any code listening for session-expired / 401 events.
type AuthInvalidatedListener = (reason?: string) => void;

// In-memory list of active listeners (registered by our root auth lifecycle hook).
const listeners = new Set<AuthInvalidatedListener>();

/**
 * Registers a callback to run whenever any API call gets a 401 Unauthorized response.
 * Returns an unsubscribe function so React useEffect can clean up safely.
 */
export function onAuthInvalidated(listener: AuthInvalidatedListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Broadcasts to the app that the current session is no longer valid (expired or revoked).
 */
export function notifyAuthInvalidated(reason?: string): void {
  for (const listener of listeners) {
    listener(reason);
  }
}
