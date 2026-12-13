import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useBildirim } from '../components/Bildirim';
import { Alan, HataKutusu } from '../components/Ortak';
import { rolAnaSayfasi } from './Giris';

const BOS_HASTA = { ad: '', soyad: '', email: '', sifre: '', telefon: '', tcKimlikNo: '', dogumTarihi: '', cinsiyet: '' };
const BOS_DOKTOR = {
  ad: '', soyad: '', email: '', sifre: '', telefon: '',
  uzmanlikId: '', unvan: 'Uzm. Dr.', deneyimYili: '', seansUcreti: '', biyografi: '',
};

export default function Kayit() {
  const { oturumAc } = useAuth();
  const bildir = useBildirim();
  const navigate = useNavigate();
  const [tur, setTur] = useState('hasta');
  const [form, setForm] = useState(BOS_HASTA);
  const [uzmanliklar, setUzmanliklar] = useState([]);
  const [hata, setHata] = useState(null);
  const [bekle, setBekle] = useState(false);

  useEffect(() => {
    api('/uzmanliklar').then(setUzmanliklar).catch(() => {});
  }, []);

  const turDegistir = (t) => {
    setTur(t);
    setForm(t === 'hasta' ? BOS_HASTA : BOS_DOKTOR);
    setHata(null);
  };
  const deg = (alan) => (e) => setForm({ ...form, [alan]: e.target.value });
  const alanHatasi = (alan) => hata?.alanlar?.[alan];

  const gonder = async (e) => {
    e.preventDefault();
    setBekle(true);
    setHata(null);
    // Boş bırakılan isteğe bağlı alanları null gönder
    const govde = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v]));
    if (tur === 'doktor') {
      for (const alan of ['uzmanlikId', 'deneyimYili', 'seansUcreti']) {
        if (govde[alan] !== null) govde[alan] = Number(govde[alan]);
      }
    }
    try {
      const yanit = await api(tur === 'hasta' ? '/auth/register' : '/auth/register/doktor', {
        method: 'POST',
        body: govde,
      });
      oturumAc(yanit);
      bildir(
        tur === 'hasta'
          ? 'Kaydınız oluşturuldu, hoş geldiniz!'
          : 'Başvurunuz alındı. Yönetici onayından sonra doktor listesinde görüneceksiniz.'
      );
      navigate(rolAnaSayfasi(yanit.kullanici.rol), { replace: true });
    } catch (err) {
      setHata(err);
    } finally {
      setBekle(false);
    }
  };

  return (
    <div className="kapsayici sayfa form-sayfa">
      <form className="kart form-kart genis" onSubmit={gonder} noValidate>
        <h1>Kayıt ol</h1>

        <div className="sekme-grup" role="tablist">
          <button type="button" role="tab" aria-selected={tur === 'hasta'} className={tur === 'hasta' ? 'aktif' : ''} onClick={() => turDegistir('hasta')}>
            Hasta olarak
          </button>
          <button type="button" role="tab" aria-selected={tur === 'doktor'} className={tur === 'doktor' ? 'aktif' : ''} onClick={() => turDegistir('doktor')}>
            Doktor olarak başvur
          </button>
        </div>

        <div className="form-izgara">
          <Alan etiket="Ad" hata={alanHatasi('ad')}>
            <input value={form.ad} onChange={deg('ad')} required />
          </Alan>
          <Alan etiket="Soyad" hata={alanHatasi('soyad')}>
            <input value={form.soyad} onChange={deg('soyad')} required />
          </Alan>
          <Alan etiket="E-posta" hata={alanHatasi('email')}>
            <input type="email" value={form.email} onChange={deg('email')} required autoComplete="email" />
          </Alan>
          <Alan etiket="Şifre" hata={alanHatasi('sifre')} ipucu="En az 6 karakter">
            <input type="password" value={form.sifre} onChange={deg('sifre')} required autoComplete="new-password" />
          </Alan>
          <Alan etiket="Telefon" hata={alanHatasi('telefon')}>
            <input type="tel" value={form.telefon} onChange={deg('telefon')} placeholder="05xx xxx xx xx" />
          </Alan>

          {tur === 'hasta' ? (
            <>
              <Alan etiket="TC Kimlik No" hata={alanHatasi('tcKimlikNo')}>
                <input value={form.tcKimlikNo} onChange={deg('tcKimlikNo')} maxLength={11} inputMode="numeric" />
              </Alan>
              <Alan etiket="Doğum tarihi" hata={alanHatasi('dogumTarihi')}>
                <input type="date" value={form.dogumTarihi} onChange={deg('dogumTarihi')} />
              </Alan>
              <Alan etiket="Cinsiyet" hata={alanHatasi('cinsiyet')}>
                <select value={form.cinsiyet} onChange={deg('cinsiyet')}>
                  <option value="">Belirtmek istemiyorum</option>
                  <option value="kadin">Kadın</option>
                  <option value="erkek">Erkek</option>
                </select>
              </Alan>
            </>
          ) : (
            <>
              <Alan etiket="Uzmanlık alanı" hata={alanHatasi('uzmanlikId')}>
                <select value={form.uzmanlikId} onChange={deg('uzmanlikId')} required>
                  <option value="">Seçin…</option>
                  {uzmanliklar.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.ad}
                    </option>
                  ))}
                </select>
              </Alan>
              <Alan etiket="Ünvan" hata={alanHatasi('unvan')}>
                <input value={form.unvan} onChange={deg('unvan')} required />
              </Alan>
              <Alan etiket="Deneyim (yıl)" hata={alanHatasi('deneyimYili')}>
                <input type="number" min={0} value={form.deneyimYili} onChange={deg('deneyimYili')} required />
              </Alan>
              <Alan etiket="Seans ücreti (TL)" hata={alanHatasi('seansUcreti')}>
                <input type="number" min={0} value={form.seansUcreti} onChange={deg('seansUcreti')} required />
              </Alan>
              <div className="tam-genislik">
                <Alan etiket="Kısa biyografi" hata={alanHatasi('biyografi')}>
                  <textarea rows={3} value={form.biyografi} onChange={deg('biyografi')} />
                </Alan>
              </div>
            </>
          )}
        </div>

        <HataKutusu hata={hata} />
        <button className="buton buton-ana tam" disabled={bekle}>
          {bekle ? 'Kaydediliyor…' : tur === 'hasta' ? 'Kayıt Ol' : 'Başvuruyu Gönder'}
        </button>
        <p className="kucuk ortala">
          Zaten hesabınız var mı? <Link to="/giris">Giriş yapın</Link>
        </p>
      </form>
    </div>
  );
}
