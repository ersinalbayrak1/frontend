import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenOku, yetkisizIsleyiciAyarla } from '../api';

const AuthContext = createContext(null);

function kayitliKullanici() {
  try {
    return tokenOku() ? JSON.parse(localStorage.getItem('kullanici')) : null;
  } catch {
    return null;
  }
}

/** Giriş yapan kullanıcıyı ve token'ı tüm uygulamaya sağlar. */
export function AuthProvider({ children }) {
  const [kullanici, setKullanici] = useState(kayitliKullanici);

  const cikis = useCallback(() => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('kullanici');
    } catch {
      /* depolama kullanılamıyor */
    }
    setKullanici(null);
  }, []);

  const kullaniciKaydet = useCallback((k) => {
    try {
      localStorage.setItem('kullanici', JSON.stringify(k));
    } catch {
      /* yoksay */
    }
    setKullanici(k);
  }, []);

  /** Giriş / kayıt yanıtını ({ token, kullanici }) saklar */
  const oturumAc = useCallback(
    (yanit) => {
      try {
        localStorage.setItem('token', yanit.token);
      } catch {
        /* yoksay */
      }
      kullaniciKaydet(yanit.kullanici);
    },
    [kullaniciKaydet]
  );

  const giris = useCallback(
    async (email, sifre) => {
      const yanit = await api('/auth/login', { method: 'POST', body: { email, sifre } });
      oturumAc(yanit);
      return yanit.kullanici;
    },
    [oturumAc]
  );

  // Token geçersizleşirse otomatik çıkış
  useEffect(() => yetkisizIsleyiciAyarla(cikis), [cikis]);

  // Sayfa yenilendiğinde token hâlâ geçerli mi kontrol et
  useEffect(() => {
    if (tokenOku()) api('/auth/me').then(kullaniciKaydet).catch(() => {});
  }, [kullaniciKaydet]);

  return (
    <AuthContext.Provider value={{ kullanici, giris, oturumAc, cikis }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
