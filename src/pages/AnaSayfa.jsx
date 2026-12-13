import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Avatar, BosDurum, HataKutusu, Yildizlar, Yukleniyor } from '../components/Ortak';
import { paraYaz } from '../utils';

export default function AnaSayfa() {
  const [uzmanliklar, setUzmanliklar] = useState([]);
  const [doktorlar, setDoktorlar] = useState(null);
  const [secili, setSecili] = useState(null);
  const [arama, setArama] = useState('');
  const [hata, setHata] = useState(null);

  useEffect(() => {
    api('/uzmanliklar').then(setUzmanliklar).catch(setHata);
  }, []);

  useEffect(() => {
    setDoktorlar(null);
    api(secili ? `/doktorlar?uzmanlikId=${secili}` : '/doktorlar')
      .then(setDoktorlar)
      .catch((e) => {
        setHata(e);
        setDoktorlar([]);
      });
  }, [secili]);

  const filtreli = useMemo(() => {
    const q = arama.trim().toLocaleLowerCase('tr-TR');
    if (!doktorlar || !q) return doktorlar;
    return doktorlar.filter((d) =>
      `${d.unvan} ${d.ad} ${d.soyad} ${d.uzmanlik}`.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [doktorlar, arama]);

  return (
    <>
      <section className="hero">
        <div className="kapsayici">
          <h1>Uzman doktorlarla online görüşün</h1>
          <p>Uzmanlık alanını seçin, doktorunuzu bulun ve birkaç tıkla randevunuzu oluşturun.</p>
          <input
            className="arama"
            type="search"
            placeholder="Doktor adı veya uzmanlık ara…"
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            aria-label="Doktor ara"
          />
        </div>
      </section>

      <div className="kapsayici sayfa">
        <HataKutusu hata={hata} />

        <div className="cipler" role="tablist" aria-label="Uzmanlık alanları">
          <button className={`cip ${secili === null ? 'aktif' : ''}`} onClick={() => setSecili(null)}>
            Tümü
          </button>
          {uzmanliklar.map((u) => (
            <button key={u.id} className={`cip ${secili === u.id ? 'aktif' : ''}`} onClick={() => setSecili(u.id)}>
              {u.ad}
            </button>
          ))}
        </div>

        {filtreli === null ? (
          <Yukleniyor />
        ) : filtreli.length === 0 ? (
          <BosDurum baslik="Doktor bulunamadı">Farklı bir uzmanlık alanı veya arama deneyin.</BosDurum>
        ) : (
          <div className="izgara">
            {filtreli.map((d) => (
              <DoktorKarti key={d.id} doktor={d} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function DoktorKarti({ doktor: d }) {
  return (
    <article className="kart doktor-kart">
      <div className="doktor-kart-ust">
        <Avatar ad={d.ad} soyad={d.soyad} />
        <div>
          <h3>
            {d.unvan} {d.ad} {d.soyad}
          </h3>
          <span className="etiket">{d.uzmanlik}</span>
        </div>
      </div>
      <p className="doktor-bio">{d.biyografi}</p>
      <div className="doktor-meta">
        <span>
          <Yildizlar puan={d.ortalamaPuan} />{' '}
          <strong>{d.ortalamaPuan ? d.ortalamaPuan.toFixed(1) : '-'}</strong>
          <span className="soluk"> ({d.degerlendirmeSayisi})</span>
        </span>
        <span className="soluk">{d.deneyimYili} yıl deneyim</span>
      </div>
      <div className="doktor-kart-alt">
        <div>
          <span className="soluk kucuk">Seans ücreti</span>
          <div className="fiyat">{paraYaz(d.seansUcreti)}</div>
        </div>
        <Link to={`/doktorlar/${d.id}`} className="buton buton-ana">
          Randevu Al
        </Link>
      </div>
    </article>
  );
}
