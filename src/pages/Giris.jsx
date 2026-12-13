import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Alan, HataKutusu } from '../components/Ortak';

const DEMO = [
  { etiket: 'Hasta', email: 'burak.koc@gmail.com' },
  { etiket: 'Doktor', email: 'ahmet.yilmaz@saglikdanisma.com' },
  { etiket: 'Admin', email: 'admin@saglikdanisma.com' },
];

export function rolAnaSayfasi(rol) {
  if (rol === 'admin') return '/admin';
  if (rol === 'doktor') return '/randevularim';
  return '/';
}

export default function Giris() {
  const { giris } = useAuth();
  const navigate = useNavigate();
  const konum = useLocation();
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState(null);
  const [bekle, setBekle] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setBekle(true);
    setHata(null);
    try {
      const k = await giris(email, sifre);
      navigate(konum.state?.from || rolAnaSayfasi(k.rol), { replace: true });
    } catch (err) {
      setHata(err);
    } finally {
      setBekle(false);
    }
  };

  return (
    <div className="kapsayici sayfa form-sayfa">
      <form className="kart form-kart" onSubmit={gonder}>
        <h1>Giriş yap</h1>
        <p className="soluk">Hesabınıza giriş yaparak randevularınızı yönetin.</p>

        <Alan etiket="E-posta">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </Alan>
        <Alan etiket="Şifre">
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            required
            autoComplete="current-password"
          />
        </Alan>

        <HataKutusu hata={hata} />
        <button className="buton buton-ana tam" disabled={bekle}>
          {bekle ? 'Giriş yapılıyor…' : 'Giriş Yap'}
        </button>
        <p className="kucuk ortala">
          Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
        </p>

        <div className="demo">
          <span className="kucuk soluk">Deneme hesapları (şifre: Sifre123!)</span>
          <div className="demo-butonlar">
            {DEMO.map((d) => (
              <button
                type="button"
                key={d.etiket}
                className="cip"
                onClick={() => {
                  setEmail(d.email);
                  setSifre('Sifre123!');
                }}
              >
                {d.etiket}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
