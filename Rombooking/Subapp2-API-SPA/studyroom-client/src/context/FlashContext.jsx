import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const FlashContext = createContext(null);

/** A short feedback message ("Booked!") that survives navigation to the next page. */
export function FlashProvider({ children }) {
  const [flash, setFlash] = useState(null);

  const showFlash = useCallback((text, type = 'success') => setFlash({ text, type, id: Date.now() }), []);
  const clearFlash = useCallback(() => setFlash(null), []);

  // Hide the message automatically after a few seconds
  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), 6000);
    return () => clearTimeout(timer);
  }, [flash]);

  const value = useMemo(() => ({ flash, showFlash, clearFlash }), [flash, showFlash, clearFlash]);
  return <FlashContext.Provider value={value}>{children}</FlashContext.Provider>;
}

export function useFlash() {
  const context = useContext(FlashContext);
  if (!context) throw new Error('useFlash must be used inside <FlashProvider>');
  return context;
}
