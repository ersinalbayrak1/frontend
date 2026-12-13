import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useBildirim } from '../components/Bildirim';
import { Avatar, BosDurum, DurumRozeti, HataKutusu, Yukleniyor } from '../components/Ortak';
import { DURUMLAR, ROL_ETIKET, paraYaz, saatYaz, tarihYaz } from '../utils';

const SEKMELER = [
  { id: 'randevular', etiket: 'Randevular' },
  { id: 'kullanicilar', etiket: 'Kullanıcılar' },
  { id: 'onay', etiket: 'Doktor Onayları' },
  { id: 'uzmanlik', etiket: 'Uzmanlık Alanları' },
];

export default function AdminPanel() {
  const bildir = useBildirim();
  const [sekme, setSekme] = useState('randevular');
  const [veri, setVeri] = useState({ randevular: null, kullanicilar: null, onay: null, uzmanliklar: null });
  const [hata, setHata] = useState(null);

  const yukle = useCallback(async () => {
    try {
      const [randevular, kullanicilar, onay, uzmanliklar] = await Promise.all([
        api('/randevular'),
        api('/admin/kullanicilar'),
        api('/admin/doktorlar/onay-bekleyen'),
        api('/uzmanliklar'),
      ]);
      setVeri({ randevular, kullanicilar, onay, uzmanliklar });
    } catch (e) {
      setHata(e);
    }
  }, []);
  useEffect(() => {
    yukle();
  }, [yukle]);

  /** İşlemi yap, bildirim göster, verileri yenile */
  const calistir = async (fn, mesaj) => {
    try {
      await fn();
      bildir(mesaj);
      await yukle();
      return true;
    } catch (e) {
      bildir(e.message, 'hata');
      return false;
    }
  };

  const { randevular, kullanicilar, onay, uzmanliklar } = veri;
  if (!randevular && !hata) return <Yukleniyor />;

  const say = (d) => randevular?.filter((r) => r.durum === d).length ?? 0;

  return (
    <div className="kapsayici sayfa">
      <div className="sayfa-baslik">
        <div>
          <h1>Yönetim Paneli</h1>
          <p className="soluk">Randevuları, kullanıcıları ve doktor başvurularını yönetin.</p>
        </div>
      </div>
      <HataKutusu hata={hata} />

      <div className="istatistikler">
        <Istatistik etiket="Toplam kullanıcı" deger={kullanicilar?.length ?? '-'} />
        <Istatistik etiket="Toplam randevu" deger={randevular?.length ?? '-'} />
        <Istatistik etiket="Onay bekleyen randevu" deger={say('beklemede')} />
        <Istatistik etiket="Tamamlanan görüşme" deger={say('tamamlandi')} />
        <Istatistik etiket="Onay bekleyen doktor" deger={onay?.length ?? '-'} vurgu={onay?.length > 0} />
      </div>

      <div className="sekme-grup" role="tablist">
        {SEKMELER.map((s) => (
          <button key={s.id} role="tab" aria-selected={sekme === s.id} className={sekme === s.id ? 'aktif' : ''} onClick={() => setSekme(s.id)}>
            {s.etiket}
            {s.id === 'onay' && onay?.length > 0 && <span className="sayac vurgu">{onay.length}</span>}
          </button>
        ))}
      </div>

      {sekme === 'randevular' && <RandevuTablosu randevular={randevular || []} calistir={calistir} />}
      {sekme === 'kullanicilar' && <KullaniciTablosu kullanicilar={kullanicilar || []} calistir={calistir} />}
      {sekme === 'onay' && <DoktorOnaylari doktorlar={onay || []} calistir={calistir} />}
      {sekme === 'uzmanlik' && <Uzmanliklar uzmanliklar={uzmanliklar || []} calistir={calistir} />}
    </div>
  );
}

function Istatistik({ etiket, deger, vurgu }) {
  return (
    <div className={`kart istatistik ${vurgu ? 'vurgu' : ''}`}>
      <span className="istatistik-deger">{deger}</span>
      <span className="istatistik-etiket">{etiket}</span>
    </div>
  );
}

function RandevuTablosu({ randevular, calistir }) {
  const [filtre, setFiltre] = useState('');
  const liste = filtre ? randevular.filter((r) => r.durum === filtre) : randevular;

  return (
    <div className="kart tablo-kart">
      <div className="tablo-arac">
        <select value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Duruma göre filtrele">
          <option value="">Tüm durumlar</option>
          {Object.entries(DURUMLAR).map(([k, v]) => (
            <option key={k} value={k}>
              {v.etiket}
            </option>
          ))}
        </select>
        <span className="soluk kucuk">{liste.length} randevu</span>
      </div>
      <div className="tablo-kaydir">
        <table className="tablo">
          <thead>
            <tr>
              <th>#</th>
              <th>Tarih</th>
              <th>Hasta</th>
              <th>Doktor</th>
              <th>Durum</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {liste.map((r) => (
              <tr key={r.id}>
                <td className="soluk">{r.id}</td>
                <td>
                  {tarihYaz(r.tarih, { gun: false })}
                  <div className="soluk kucuk">{saatYaz(r.saat)}</div>
                </td>
                <td>{r.hastaAdi}</td>
                <td>
                  {r.doktorAdi}
                  <div className="soluk kucuk">{r.uzmanlik}</div>
                </td>
                <td>
                  <DurumRozeti durum={r.durum} />
                </td>
                <td className="sag">
                  {r.durum === 'beklemede' && (
                    <button className="buton buton-hayalet kucuk-buton" onClick={() => calistir(() => api(`/randevular/${r.id}/onayla`, { method: 'PUT' }), 'Randevu onaylandı')}>
                      Onayla
                    </button>
                  )}
                  {(r.durum === 'beklemede' || r.durum === 'onaylandi') && (
                    <button
                      className="buton buton-tehlike kucuk-buton"
                      onClick={() => window.confirm('Randevu iptal edilsin mi?') && calistir(() => api(`/randevular/${r.id}/iptal`, { method: 'PUT' }), 'Randevu iptal edildi')}
                    >
                      İptal
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KullaniciTablosu({ kullanicilar, calistir }) {
  const { kullanici: ben } = useAuth();
  const [rol, setRol] = useState('');
  const liste = rol ? kullanicilar.filter((k) => k.rol === rol) : kullanicilar;

  return (
    <div className="kart tablo-kart">
      <div className="tablo-arac">
        <select value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Role göre filtrele">
          <option value="">Tüm roller</option>
          {Object.entries(ROL_ETIKET).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <span className="soluk kucuk">{liste.length} kullanıcı</span>
      </div>
      <div className="tablo-kaydir">
        <table className="tablo">
          <thead>
            <tr>
              <th>Kullanıcı</th>
              <th>E-posta</th>
              <th>Rol</th>
              <th>Durum</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {liste.map((k) => (
              <tr key={k.id} className={k.aktifMi ? '' : 'pasif-satir'}>
                <td>
                  <div className="hucre-kisi">
                    <Avatar ad={k.ad} soyad={k.soyad} boyut="kucuk" />
                    {k.ad} {k.soyad}
                  </div>
                </td>
                <td>{k.email}</td>
                <td>{ROL_ETIKET[k.rol]}</td>
                <td>
                  <span className={`rozet ${k.aktifMi ? 'rozet-yesil' : 'rozet-gri'}`}>{k.aktifMi ? 'Aktif' : 'Pasif'}</span>
                </td>
                <td className="sag">
                  {k.id !== ben.id && (
                    <button
                      className={`buton kucuk-buton ${k.aktifMi ? 'buton-tehlike' : 'buton-hayalet'}`}
                      onClick={() =>
                        calistir(
                          () => api(`/admin/kullanicilar/${k.id}/aktif?deger=${!k.aktifMi}`, { method: 'PUT' }),
                          k.aktifMi ? 'Kullanıcı pasife alındı' : 'Kullanıcı aktif edildi'
                        )
                      }
                    >
                      {k.aktifMi ? 'Pasife al' : 'Aktif et'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DoktorOnaylari({ doktorlar, calistir }) {
  if (doktorlar.length === 0) return <BosDurum baslik="Onay bekleyen doktor yok" />;
  return (
    <div className="izgara">
      {doktorlar.map((d) => (
        <article key={d.id} className="kart doktor-kart">
          <div className="doktor-kart-ust">
            <Avatar ad={d.ad} soyad={d.soyad} />
            <div>
              <h3>
                {d.unvan} {d.ad} {d.soyad}
              </h3>
              <span className="etiket">{d.uzmanlik}</span>
            </div>
          </div>
          <p className="doktor-bio">{d.biyografi || 'Biyografi girilmemiş.'}</p>
          <div className="doktor-meta">
            <span className="soluk">{d.deneyimYili} yıl deneyim</span>
            <strong>{paraYaz(d.seansUcreti)}</strong>
          </div>
          <button className="buton buton-ana tam" onClick={() => calistir(() => api(`/admin/doktorlar/${d.id}/onayla`, { method: 'PUT' }), 'Doktor onaylandı')}>
            Onayla ve yayınla
          </button>
        </article>
      ))}
    </div>
  );
}

function Uzmanliklar({ uzmanliklar, calistir }) {
  const [ad, setAd] = useState('');

  const ekle = async (e) => {
    e.preventDefault();
    const ok = await calistir(() => api('/uzmanliklar', { method: 'POST', body: { ad } }), 'Uzmanlık alanı eklendi');
    if (ok) setAd('');
  };

  return (
    <div className="kart">
      <form className="satir-form" onSubmit={ekle}>
        <input value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Yeni uzmanlık alanı adı" required maxLength={100} aria-label="Uzmanlık adı" />
        <button className="buton buton-ana">Ekle</button>
      </form>
      <ul className="basit-liste">
        {uzmanliklar.map((u) => (
          <li key={u.id}>
            <span>{u.ad}</span>
            <button
              className="buton buton-tehlike kucuk-buton"
              onClick={() => window.confirm(`"${u.ad}" silinsin mi?`) && calistir(() => api(`/uzmanliklar/${u.id}`, { method: 'DELETE' }), 'Uzmanlık alanı silindi')}
            >
              Sil
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
