import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useBildirim } from '../components/Bildirim';
import { Alan, BosDurum, DurumRozeti, HataKutusu, Modal, YildizSecici, Yildizlar, Yukleniyor } from '../components/Ortak';
import { saatYaz, tarihYaz } from '../utils';

const SEKMELER = [
  { id: 'yaklasan', etiket: 'Aktif', durumlar: ['beklemede', 'onaylandi'] },
  { id: 'gecmis', etiket: 'Geçmiş', durumlar: ['tamamlandi', 'iptal'] },
  { id: 'tumu', etiket: 'Tümü', durumlar: null },
];

/** Hasta: aldığı randevular. Doktor: kendisine verilen randevular. */
export default function Randevularim() {
  const { kullanici } = useAuth();
  const bildir = useBildirim();
  const doktorMu = kullanici.rol === 'doktor';
  const [randevular, setRandevular] = useState(null);
  const [hata, setHata] = useState(null);
  const [sekme, setSekme] = useState('yaklasan');
  const [modal, setModal] = useState(null); // { tur: 'tamamla' | 'degerlendir', randevu }

  const yukle = useCallback(() => {
    api('/randevular/benim')
      .then(setRandevular)
      .catch((e) => {
        setHata(e);
        setRandevular([]);
      });
  }, []);
  useEffect(yukle, [yukle]);

  const liste = useMemo(() => {
    if (!randevular) return null;
    const s = SEKMELER.find((x) => x.id === sekme);
    const l = s.durumlar ? randevular.filter((r) => s.durumlar.includes(r.durum)) : randevular;
    // Yaklaşanlar en yakın tarihten başlasın
    return sekme === 'yaklasan' ? [...l].reverse() : l;
  }, [randevular, sekme]);

  const sayi = (s) => (s.durumlar ? randevular?.filter((r) => s.durumlar.includes(r.durum)).length : randevular?.length);

  const islem = async (yol, mesaj, onayMetni) => {
    if (onayMetni && !window.confirm(onayMetni)) return;
    try {
      await api(yol, { method: 'PUT' });
      bildir(mesaj);
      yukle();
    } catch (e) {
      bildir(e.message, 'hata');
    }
  };

  const bekleyen = randevular?.filter((r) => r.durum === 'beklemede').length || 0;

  return (
    <div className="kapsayici sayfa">
      <div className="sayfa-baslik">
        <div>
          <h1>Randevularım</h1>
          <p className="soluk">
            {doktorMu
              ? 'Size gelen randevu taleplerini onaylayın, görüşme sonrası not ve reçete yazın.'
              : 'Aldığınız randevuları takip edin, tamamlanan görüşmeleri değerlendirin.'}
          </p>
        </div>
        {!doktorMu && (
          <Link to="/" className="buton buton-ana">
            + Yeni randevu
          </Link>
        )}
      </div>

      {doktorMu && bekleyen > 0 && (
        <div className="uyari uyari-bilgi">Onayınızı bekleyen {bekleyen} randevu talebi var.</div>
      )}
      <HataKutusu hata={hata} />

      <div className="sekme-grup" role="tablist">
        {SEKMELER.map((s) => (
          <button key={s.id} role="tab" aria-selected={sekme === s.id} className={sekme === s.id ? 'aktif' : ''} onClick={() => setSekme(s.id)}>
            {s.etiket} {randevular && <span className="sayac">{sayi(s)}</span>}
          </button>
        ))}
      </div>

      {liste === null ? (
        <Yukleniyor />
      ) : liste.length === 0 ? (
        <BosDurum baslik="Bu listede randevu yok" />
      ) : (
        <div className="randevu-listesi">
          {liste.map((r) => (
            <RandevuKarti
              key={r.id}
              r={r}
              doktorMu={doktorMu}
              onayla={() => islem(`/randevular/${r.id}/onayla`, 'Randevu onaylandı')}
              iptal={() => islem(`/randevular/${r.id}/iptal`, 'Randevu iptal edildi', 'Bu randevuyu iptal etmek istediğinize emin misiniz?')}
              tamamla={() => setModal({ tur: 'tamamla', randevu: r })}
              degerlendir={() => setModal({ tur: 'degerlendir', randevu: r })}
            />
          ))}
        </div>
      )}

      {modal?.tur === 'tamamla' && (
        <TamamlaModal randevu={modal.randevu} kapat={() => setModal(null)} bitti={() => { setModal(null); bildir('Görüşme tamamlandı'); yukle(); }} />
      )}
      {modal?.tur === 'degerlendir' && (
        <DegerlendirModal randevu={modal.randevu} kapat={() => setModal(null)} bitti={() => { setModal(null); bildir('Değerlendirmeniz için teşekkürler'); yukle(); }} />
      )}
    </div>
  );
}

function RandevuKarti({ r, doktorMu, onayla, iptal, tamamla, degerlendir }) {
  const [gun, ay] = new Date(r.tarih + 'T00:00:00')
    .toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
    .split(' ');
  const aktif = r.durum === 'beklemede' || r.durum === 'onaylandi';

  return (
    <article className={`kart randevu-kart durum-${r.durum}`}>
      <div className="takvim-yaprak">
        <span className="takvim-gun">{gun}</span>
        <span className="takvim-ay">{ay}</span>
        <span className="takvim-saat">{saatYaz(r.saat)}</span>
      </div>

      <div className="randevu-govde">
        <div className="randevu-ust">
          <div>
            <h3>{doktorMu ? r.hastaAdi : r.doktorAdi}</h3>
            <span className="soluk kucuk">
              {doktorMu ? 'Hasta' : r.uzmanlik} · {tarihYaz(r.tarih)}, {saatYaz(r.saat)}
            </span>
          </div>
          <DurumRozeti durum={r.durum} />
        </div>

        {r.sikayet && (
          <p className="randevu-sikayet">
            <span className="soluk">Şikayet:</span> {r.sikayet}
          </p>
        )}

        {r.durum === 'tamamlandi' && (r.doktorNotu || r.recete) && (
          <div className="not-kutusu">
            {r.doktorNotu && (
              <p>
                <strong>Doktor notu:</strong> {r.doktorNotu}
              </p>
            )}
            {r.recete && (
              <p>
                <strong>Reçete:</strong> {r.recete}
              </p>
            )}
          </div>
        )}

        <div className="randevu-aksiyonlar">
          {doktorMu && r.durum === 'beklemede' && (
            <button className="buton buton-ana kucuk-buton" onClick={onayla}>
              Onayla
            </button>
          )}
          {doktorMu && r.durum === 'onaylandi' && (
            <button className="buton buton-ana kucuk-buton" onClick={tamamla}>
              Görüşmeyi tamamla
            </button>
          )}
          {!doktorMu && r.durum === 'tamamlandi' &&
            (r.verilenPuan ? (
              <span className="kucuk">
                Puanınız: <Yildizlar puan={r.verilenPuan} />
              </span>
            ) : (
              <button className="buton buton-ana kucuk-buton" onClick={degerlendir}>
                Değerlendir
              </button>
            ))}
          {doktorMu && r.durum === 'tamamlandi' && r.verilenPuan && (
            <span className="kucuk">
              Hastanın puanı: <Yildizlar puan={r.verilenPuan} />
            </span>
          )}
          {aktif && (
            <button className="buton buton-tehlike kucuk-buton" onClick={iptal}>
              İptal et
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function TamamlaModal({ randevu, kapat, bitti }) {
  const [doktorNotu, setNot] = useState('');
  const [recete, setRecete] = useState('');
  const [hata, setHata] = useState(null);
  const [bekle, setBekle] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setBekle(true);
    try {
      await api(`/randevular/${randevu.id}/tamamla`, { method: 'PUT', body: { doktorNotu, recete: recete || null } });
      bitti();
    } catch (err) {
      setHata(err);
      setBekle(false);
    }
  };

  return (
    <Modal baslik={`Görüşmeyi tamamla: ${randevu.hastaAdi}`} kapat={kapat}>
      <form onSubmit={gonder}>
        {randevu.sikayet && <p className="soluk">Şikayet: {randevu.sikayet}</p>}
        <Alan etiket="Doktor notu / tanı" hata={hata?.alanlar?.doktorNotu}>
          <textarea rows={4} value={doktorNotu} onChange={(e) => setNot(e.target.value)} required autoFocus />
        </Alan>
        <Alan etiket="Reçete (isteğe bağlı)">
          <textarea rows={2} value={recete} onChange={(e) => setRecete(e.target.value)} />
        </Alan>
        <HataKutusu hata={hata} />
        <div className="modal-alt">
          <button type="button" className="buton buton-hayalet" onClick={kapat}>
            Vazgeç
          </button>
          <button className="buton buton-ana" disabled={bekle || !doktorNotu.trim()}>
            Kaydet ve tamamla
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DegerlendirModal({ randevu, kapat, bitti }) {
  const [puan, setPuan] = useState(0);
  const [yorum, setYorum] = useState('');
  const [hata, setHata] = useState(null);
  const [bekle, setBekle] = useState(false);

  const gonder = async (e) => {
    e.preventDefault();
    setBekle(true);
    try {
      await api('/degerlendirmeler', { method: 'POST', body: { randevuId: randevu.id, puan, yorum: yorum || null } });
      bitti();
    } catch (err) {
      setHata(err);
      setBekle(false);
    }
  };

  return (
    <Modal baslik={`${randevu.doktorAdi} ile görüşmeniz`} kapat={kapat}>
      <form onSubmit={gonder}>
        <Alan etiket="Puanınız">
          <YildizSecici deger={puan} onChange={setPuan} />
        </Alan>
        <Alan etiket="Yorumunuz (isteğe bağlı)">
          <textarea rows={3} maxLength={1000} value={yorum} onChange={(e) => setYorum(e.target.value)} />
        </Alan>
        <HataKutusu hata={hata} />
        <div className="modal-alt">
          <button type="button" className="buton buton-hayalet" onClick={kapat}>
            Vazgeç
          </button>
          <button className="buton buton-ana" disabled={bekle || puan === 0}>
            Gönder
          </button>
        </div>
      </form>
    </Modal>
  );
}
