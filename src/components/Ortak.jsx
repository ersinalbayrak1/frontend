import { useEffect } from 'react';
import { DURUMLAR, basHarfler } from '../utils';

export function DurumRozeti({ durum }) {
  const d = DURUMLAR[durum] || { etiket: durum, sinif: 'rozet-gri' };
  return <span className={`rozet ${d.sinif}`}>{d.etiket}</span>;
}

/** Salt okunur yıldızlar */
export function Yildizlar({ puan, boyut = 'kucuk' }) {
  const dolu = Math.round(puan || 0);
  return (
    <span className={`yildizlar yildizlar-${boyut}`} aria-label={`5 üzerinden ${puan} puan`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= dolu ? 'yildiz dolu' : 'yildiz'}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Tıklanabilir puan seçici */
export function YildizSecici({ deger, onChange }) {
  return (
    <div className="yildiz-secici" role="radiogroup" aria-label="Puan">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={deger === i}
          aria-label={`${i} puan`}
          className={i <= deger ? 'yildiz dolu' : 'yildiz'}
          onClick={() => onChange(i)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function Avatar({ ad, soyad, boyut = 'orta' }) {
  return <div className={`avatar avatar-${boyut}`}>{basHarfler(ad, soyad)}</div>;
}

export function Yukleniyor({ metin = 'Yükleniyor…' }) {
  return (
    <div className="yukleniyor">
      <span className="spinner" /> {metin}
    </div>
  );
}

export function HataKutusu({ hata }) {
  if (!hata) return null;
  return <div className="uyari uyari-hata">{hata.message || String(hata)}</div>;
}

export function BosDurum({ baslik, children }) {
  return (
    <div className="bos-durum">
      <div className="bos-durum-ikon">∅</div>
      <h3>{baslik}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Modal({ baslik, kapat, children }) {
  useEffect(() => {
    const tus = (e) => e.key === 'Escape' && kapat();
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [kapat]);

  return (
    <div className="modal-arka" onMouseDown={(e) => e.target === e.currentTarget && kapat()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={baslik}>
        <div className="modal-baslik">
          <h3>{baslik}</h3>
          <button className="ikon-buton" onClick={kapat} aria-label="Kapat">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Form alanı + backend'den gelen alan hatası */
export function Alan({ etiket, hata, children, ipucu }) {
  return (
    <label className={`alan ${hata ? 'alan-hatali' : ''}`}>
      <span className="alan-etiket">{etiket}</span>
      {children}
      {hata ? <span className="alan-hata">{hata}</span> : ipucu && <span className="alan-ipucu">{ipucu}</span>}
    </label>
  );
}
