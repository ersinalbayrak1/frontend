// Backend ile konuşan tek yer. Token varsa her isteğe "Authorization: Bearer" ekler.
// Vite proxy sayesinde /api istekleri http://localhost:8081'e gider.

const BASE = '/api';

export class ApiHata extends Error {
  constructor(durum, mesaj, alanlar) {
    super(mesaj);
    this.durum = durum;
    this.alanlar = alanlar || {};
  }
}

let yetkisizIslemi = null;
/** Token geçersizleşince (401) çağrılacak fonksiyon (oturumu kapatır). */
export function yetkisizIsleyiciAyarla(fn) {
  yetkisizIslemi = fn;
}

export function tokenOku() {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}

export async function api(yol, { method = 'GET', body } = {}) {
  const token = tokenOku();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let yanit;
  try {
    yanit = await fetch(BASE + yol, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiHata(0, 'Sunucuya ulaşılamadı. Backend çalışıyor mu?');
  }

  if (yanit.status === 204) return null;

  let veri = null;
  const metin = await yanit.text();
  if (metin) {
    try {
      veri = JSON.parse(metin);
    } catch {
      veri = null;
    }
  }

  if (!yanit.ok) {
    if (yanit.status === 401 && token && yetkisizIslemi) yetkisizIslemi();
    const mesaj =
      veri?.hata ||
      (yanit.status >= 500 ? 'Sunucuya ulaşılamadı veya sunucu hatası oluştu.' : `İstek başarısız (${yanit.status})`);
    throw new ApiHata(yanit.status, mesaj, veri?.alanlar);
  }
  return veri;
}
