import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROL_ETIKET } from '../utils';
import { Avatar } from './Ortak';

/* Küçük çizgi ikonlar (ek kütüphane gerektirmez) */
const Ikon = ({ d, boyut = 15 }) => (
  <svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const TelefonIkon = () => <Ikon d={<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />} />;
const MailIkon = () => <Ikon d={<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></>} />;
const SaatIkon = () => <Ikon d={<><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>} />;
const KalkanIkon = () => <Ikon d={<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>} />;
const OkIkon = () => <Ikon boyut={14} d={<path d="m6 9 6 6 6-6" />} />;
const TakvimIkon = () => <Ikon d={<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>} />;
const PanelIkon = () => <Ikon d={<><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>} />;
const CikisIkon = () => <Ikon d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>} />;

export default function Navbar() {
  const { kullanici, cikis } = useAuth();
  const navigate = useNavigate();
  const konum = useLocation();
  const [mobilAcik, setMobilAcik] = useState(false);
  const [menuAcik, setMenuAcik] = useState(false);
  const menuRef = useRef(null);

  // Sayfa değişince açık menüleri kapat
  useEffect(() => {
    setMobilAcik(false);
    setMenuAcik(false);
  }, [konum.pathname]);

  // Kullanıcı menüsü: dışarı tıklayınca veya Esc ile kapanır
  useEffect(() => {
    if (!menuAcik) return;
    const tikla = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuAcik(false);
    const tus = (e) => e.key === 'Escape' && setMenuAcik(false);
    document.addEventListener('mousedown', tikla);
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('mousedown', tikla);
      document.removeEventListener('keydown', tus);
    };
  }, [menuAcik]);

  const cikisYap = () => {
    cikis();
    navigate('/');
  };

  const rol = kullanici?.rol;
  const linkler = [{ to: '/', etiket: 'Doktorlarımız', end: true }];
  if (rol === 'hasta' || rol === 'doktor') linkler.push({ to: '/randevularim', etiket: 'Randevularım' });
  if (rol === 'admin') linkler.push({ to: '/admin', etiket: 'Yönetim Paneli' });

  return (
    <header className="ust-alan">
      {/* Üst bilgi şeridi */}
      <div className="bilgi-serit">
        <div className="kapsayici bilgi-serit-ic">
          <div className="bilgi-serit-sol">
            <span><TelefonIkon /> 0850 000 00 00</span>
            <span><MailIkon /> destek@saglikdanis.com</span>
            <span className="genis-ekran"><SaatIkon /> Hafta içi 09:00 – 17:00</span>
          </div>
          <span className="bilgi-serit-sag"><KalkanIkon /> KVKK uyumlu, güvenli görüşme</span>
        </div>
      </div>

      {/* Ana menü */}
      <nav className="navbar" aria-label="Ana menü">
        <div className="kapsayici navbar-ic">
          <Link to="/" className="logo" aria-label="SağlıkDanış ana sayfa">
            <span className="logo-amblem" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor" /></svg>
            </span>
            <span className="logo-metin">
              <strong>SağlıkDanış</strong>
              <small>Online Sağlık Danışmanlık</small>
            </span>
          </Link>

          <div className={`nav-panel ${mobilAcik ? 'acik' : ''}`}>
            <ul className="nav-menu">
              {linkler.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end}>{l.etiket}</NavLink>
                </li>
              ))}
            </ul>

            <div className="nav-aksiyon">
              {!kullanici && (
                <>
                  <Link to="/giris" className="nav-giris">Giriş Yap</Link>
                  <Link to="/kayit" className="buton buton-ana">Ücretsiz Kayıt Ol</Link>
                </>
              )}

              {rol === 'hasta' && (
                <Link to="/" className="buton buton-ana genis-ekran-buton"><TakvimIkon /> Randevu Al</Link>
              )}

              {kullanici && (
                <div className="kullanici-menu" ref={menuRef}>
                  <button
                    className="kullanici-tetik"
                    onClick={() => setMenuAcik(!menuAcik)}
                    aria-haspopup="menu"
                    aria-expanded={menuAcik}
                  >
                    <Avatar ad={kullanici.ad} soyad={kullanici.soyad} boyut="kucuk" />
                    <span className="kullanici-ozet">
                      <span className="kullanici-ad">{kullanici.ad} {kullanici.soyad}</span>
                      <span className="kullanici-rol">{ROL_ETIKET[rol]}</span>
                    </span>
                    <OkIkon />
                  </button>

                  {menuAcik && (
                    <div className="acilir-menu" role="menu">
                      <div className="acilir-baslik">
                        <strong>{kullanici.ad} {kullanici.soyad}</strong>
                        <span>{kullanici.email}</span>
                      </div>
                      {(rol === 'hasta' || rol === 'doktor') && (
                        <Link to="/randevularim" role="menuitem"><TakvimIkon /> Randevularım</Link>
                      )}
                      {rol === 'admin' && (
                        <Link to="/admin" role="menuitem"><PanelIkon /> Yönetim Paneli</Link>
                      )}
                      <button role="menuitem" className="acilir-cikis" onClick={cikisYap}>
                        <CikisIkon /> Çıkış Yap
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            className="menu-buton"
            onClick={() => setMobilAcik(!mobilAcik)}
            aria-label={mobilAcik ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobilAcik}
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>
    </header>
  );
}
