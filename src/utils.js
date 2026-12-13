// Biçimlendirme yardımcıları

/** "2026-11-27" -> "27 Kasım 2026 Cuma" */
export function tarihYaz(iso, { gun = true } = {}) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(gun ? { weekday: 'long' } : {}),
  });
}

/** "10:30:00" -> "10:30" */
export const saatYaz = (s) => (s ? s.slice(0, 5) : '');

export const paraYaz = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);

/** Tarihi yerel saate göre "YYYY-MM-DD" yapar (toISOString UTC'ye çevirdiği için kullanılmıyor). */
export function yerelTarih(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const g = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${g}`;
}

/** Bugünden itibaren ilk hafta içi gün */
export function ilkIsGunu() {
  const d = new Date();
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return yerelTarih(d);
}

export const basHarfler = (ad = '', soyad = '') =>
  (ad.charAt(0) + soyad.charAt(0)).toLocaleUpperCase('tr-TR');

export const DURUMLAR = {
  beklemede: { etiket: 'Onay bekliyor', sinif: 'rozet-sari' },
  onaylandi: { etiket: 'Onaylandı', sinif: 'rozet-mavi' },
  tamamlandi: { etiket: 'Tamamlandı', sinif: 'rozet-yesil' },
  iptal: { etiket: 'İptal edildi', sinif: 'rozet-gri' },
};

export const ROL_ETIKET = { admin: 'Yönetici', doktor: 'Doktor', hasta: 'Hasta' };

/** Çalışma saatleri: 09:00 - 17:00 arası 30 dakikalık seanslar */
export function seansSaatleri() {
  const liste = [];
  for (let dk = 9 * 60; dk < 17 * 60; dk += 30) {
    liste.push(`${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`);
  }
  return liste;
}
