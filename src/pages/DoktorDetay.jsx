import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useBildirim } from '../components/Bildirim';
import { Alan, Avatar, BosDurum, HataKutusu, Yildizlar, Yukleniyor } from '../components/Ortak';
import { ilkIsGunu, paraYaz, seansSaatleri, tarihYaz, yerelTarih } from '../utils';

export default function DoktorDetay() {
  const { id } = useParams();
  const [doktor, setDoktor] = useState(null);
  const [yorumlar, setYorumlar] = useState([]);
  const [hata, setHata] = useState(null);

  useEffect(() => {
    api(`/doktorlar/${id}`).then(setDoktor).catch(setHata);
    api(`/doktorlar/${id}/degerlendirmeler`).then(setYorumlar).catch(() => {});
  }, [id]);

  if (hata)
    return (
      <div className="kapsayici sayfa">
        <HataKutusu hata={hata} />
        <Link to="/">← Doktorlara dön</Link>
      </div>
    );
  if (!doktor) return <Yukleniyor />;

  return (
    <div className="kapsayici sayfa">
      <Link to="/" className="geri-link">
        ← Tüm doktorlar
      </Link>
      <div className="detay-duzen">
        <div className="detay-sol">
          <section className="kart">
            <div className="profil-ust">
              <Avatar ad={doktor.ad} soyad={doktor.soyad} boyut="buyuk" />
              <div>
                <h1>
                  {doktor.unvan} {doktor.ad} {doktor.soyad}
                </h1>
                <span className="etiket">{doktor.uzmanlik}</span>
                <div className="profil-istatistik">
                  <span>
                    <Yildizlar puan={doktor.ortalamaPuan} /> <strong>{doktor.ortalamaPuan.toFixed(1)}</strong>{' '}
                    <span className="soluk">({doktor.degerlendirmeSayisi} değerlendirme)</span>
                  </span>
                  <span>{doktor.deneyimYili} yıl deneyim</span>
                  <span>
                    Seans: <strong>{paraYaz(doktor.seansUcreti)}</strong>
                  </span>
                </div>
              </div>
            </div>
            {doktor.biyografi && <p className="profil-bio">{doktor.biyografi}</p>}
          </section>

          <section className="kart">
            <h2>Hasta değerlendirmeleri</h2>
            {yorumlar.length === 0 ? (
              <p className="soluk">Henüz değerlendirme yok.</p>
            ) : (
              <ul className="yorum-listesi">
                {yorumlar.map((y) => (
                  <li key={y.id}>
                    <div className="yorum-ust">
                      <strong>{y.hastaAdi}</strong>
                      <Yildizlar puan={y.puan} />
                    </div>
                    {y.yorum && <p>{y.yorum}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="detay-sag">
          <RandevuPaneli doktor={doktor} />
        </aside>
      </div>
    </div>
  );
}

function RandevuPaneli({ doktor }) {
  const { kullanici } = useAuth();
  const bildir = useBildirim();
  const navigate = useNavigate();
  const [tarih, setTarih] = useState(ilkIsGunu);
  const [dolu, setDolu] = useState([]);
  const [saat, setSaat] = useState(null);
  const [sikayet, setSikayet] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState(null);

  const gun = new Date(tarih + 'T00:00:00').getDay();
  const haftaSonu = gun === 0 || gun === 6;
  const bugun = yerelTarih(new Date());
  const simdi = new Date();
  const simdiSaat = `${String(simdi.getHours()).padStart(2, '0')}:${String(simdi.getMinutes()).padStart(2, '0')}`;

  useEffect(() => {
    setSaat(null);
    if (!tarih || haftaSonu) return setDolu([]);
    api(`/doktorlar/${doktor.id}/dolu-saatler?tarih=${tarih}`)
      .then((l) => setDolu(l.map((s) => s.slice(0, 5))))
      .catch(() => setDolu([]));
  }, [tarih, doktor.id, haftaSonu]);

  if (!kullanici) {
    return (
      <div className="kart randevu-panel">
        <h2>Randevu al</h2>
        <p className="soluk">Randevu oluşturmak için giriş yapmanız gerekiyor.</p>
        <Link to="/giris" state={{ from: `/doktorlar/${doktor.id}` }} className="buton buton-ana tam">
          Giriş Yap
        </Link>
        <p className="kucuk ortala">
          Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
        </p>
      </div>
    );
  }
  if (kullanici.rol !== 'hasta') {
    return (
      <div className="kart randevu-panel">
        <h2>Randevu al</h2>
        <p className="soluk">Randevuyu yalnızca hasta hesapları oluşturabilir.</p>
      </div>
    );
  }

  const gonder = async (e) => {
    e.preventDefault();
    if (!saat) return;
    setGonderiliyor(true);
    setHata(null);
    try {
      await api('/randevular', { method: 'POST', body: { doktorId: doktor.id, tarih, saat, sikayet } });
      bildir('Randevu talebiniz alındı. Doktor onayı bekleniyor.');
      navigate('/randevularim');
    } catch (err) {
      setHata(err);
      if (err.durum === 409) setDolu((d) => [...d, saat]);
    } finally {
      setGonderiliyor(false);
    }
  };

  return (
    <form className="kart randevu-panel" onSubmit={gonder}>
      <h2>Randevu al</h2>
      <Alan etiket="Tarih">
        <input type="date" value={tarih} min={bugun} onChange={(e) => setTarih(e.target.value)} required />
      </Alan>

      <div className="alan">
        <span className="alan-etiket">Saat {tarih && !haftaSonu && <span className="soluk">— {tarihYaz(tarih)}</span>}</span>
        {haftaSonu ? (
          <BosDurum baslik="Hafta sonu randevu verilmiyor">Lütfen hafta içi bir gün seçin.</BosDurum>
        ) : (
          <div className="saat-izgara">
            {seansSaatleri().map((s) => {
              const kapali = dolu.includes(s) || (tarih === bugun && s <= simdiSaat);
              return (
                <button
                  type="button"
                  key={s}
                  disabled={kapali}
                  className={`saat ${saat === s ? 'secili' : ''}`}
                  onClick={() => setSaat(s)}
                  aria-pressed={saat === s}
                >
                  {s}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Alan etiket="Şikayetiniz (isteğe bağlı)">
        <textarea
          rows={3}
          maxLength={2000}
          value={sikayet}
          onChange={(e) => setSikayet(e.target.value)}
          placeholder="Kısaca şikayetinizi yazın…"
        />
      </Alan>

      <HataKutusu hata={hata} />

      <div className="ozet-satir">
        <span>Ücret</span>
        <strong>{paraYaz(doktor.seansUcreti)}</strong>
      </div>
      <button className="buton buton-ana tam" disabled={!saat || gonderiliyor}>
        {gonderiliyor ? 'Gönderiliyor…' : saat ? `${saat} için randevu al` : 'Saat seçin'}
      </button>
    </form>
  );
}
