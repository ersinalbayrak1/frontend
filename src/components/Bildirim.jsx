import { createContext, useCallback, useContext, useState } from 'react';

const BildirimContext = createContext(() => {});

/** Sağ altta kısa süreli bildirim (toast) gösterir. */
export function BildirimProvider({ children }) {
  const [liste, setListe] = useState([]);

  const bildir = useCallback((mesaj, tur = 'basari') => {
    const id = Date.now() + Math.random();
    setListe((l) => [...l, { id, mesaj, tur }]);
    setTimeout(() => setListe((l) => l.filter((b) => b.id !== id)), 3500);
  }, []);

  return (
    <BildirimContext.Provider value={bildir}>
      {children}
      <div className="bildirimler" role="status" aria-live="polite">
        {liste.map((b) => (
          <div key={b.id} className={`bildirim bildirim-${b.tur}`}>
            {b.mesaj}
          </div>
        ))}
      </div>
    </BildirimContext.Provider>
  );
}

export const useBildirim = () => useContext(BildirimContext);
