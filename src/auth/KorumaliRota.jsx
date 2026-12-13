import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

/**
 * Rol bazlı sayfa koruması.
 * Giriş yoksa /giris'e, rol uygun değilse ana sayfaya yönlendirir.
 * (Asıl güvenlik backend'de; bu sadece kullanıcı deneyimi için.)
 */
export default function KorumaliRota({ roller, children }) {
  const { kullanici } = useAuth();
  const konum = useLocation();

  if (!kullanici) return <Navigate to="/giris" replace state={{ from: konum.pathname }} />;
  if (roller && !roller.includes(kullanici.rol)) return <Navigate to="/" replace />;
  return children;
}
