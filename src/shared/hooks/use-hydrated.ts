import { useEffect, useState } from 'react';

type PersistedStore = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (callback: () => void) => () => void;
  };
};

/** Se o store já leu do aparelho o que estava salvo. */
export function useHydrated(store: PersistedStore): boolean {
  const [hydrated, setHydrated] = useState(() => store.persist.hasHydrated());
  useEffect(() => {
    const unsubscribe = store.persist.onFinishHydration(() => setHydrated(true));
    // Pode ter terminado entre o primeiro render e este efeito.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (store.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, [store]);
  return hydrated;
}
