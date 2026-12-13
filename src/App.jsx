import { Link, Route, Routes } from 'react-router-dom';
import KorumaliRota from './auth/KorumaliRota';
import Navbar from './components/Navbar';
import AdminPanel from './pages/AdminPanel';
import AnaSayfa from './pages/AnaSayfa';
import DoktorDetay from './pages/DoktorDetay';
import Giris from './pages/Giris';
import Kayit from './pages/Kayit';
import Randevularim from './pages/Randevularim';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<AnaSayfa />} />
          <Route path="/doktorlar/:id" element={<DoktorDetay />} />
          <Route path="/giris" element={<Giris />} />
          <Route path="/kayit" element={<Kayit />} />
          <Route
            path="/randevularim"
            element={
              <KorumaliRota roller={['hasta', 'doktor']}>
                <Randevularim />
              </KorumaliRota>
            }
          />
          <Route
            path="/admin"
            element={
              <KorumaliRota roller={['admin']}>
                <AdminPanel />
              </KorumaliRota>
            }
          />
          <Route
            path="*"
            element={
              <div className="kapsayici sayfa ortala">
                <h1>Sayfa bulunamadı</h1>
                <Link to="/">Ana sayfaya dön</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="altbilgi">
        <div className="kapsayici">SağlıkDanış · Online Sağlık Danışmanlık Randevu Sistemi</div>
      </footer>
    </>
  );
}
