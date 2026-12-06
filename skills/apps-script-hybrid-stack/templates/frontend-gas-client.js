/**
 * CORS-Safe Frontend Client untuk Google Apps Script Pure REST API
 * Kompatibel dengan HTML/JS statis (GitHub Pages / Cloudflare Pages), Vite, Astro, dan Next.js.
 *
 * Fitur:
 * - POST memakai Content-Type: text/plain;charset=utf-8 (menghindari CORS preflight OPTIONS GAS)
 * - Selalu menyertakan redirect: 'follow' (mengikuti 302 Google script.googleusercontent.com)
 * - Timeout eksplisit & retry otomatis untuk gangguan jaringan sementara
 * - Opsi SWR cache lokal via localStorage agar UI tampil instan (0ms)
 */

function createGasClient(baseUrl, defaultOptions = {}) {
  if (!baseUrl) throw new Error('baseUrl GAS_API_URL wajib diisi.');

  const timeoutMs = defaultOptions.timeoutMs || 15000;
  const maxRetries = defaultOptions.maxRetries || 2;
  const cachePrefix = defaultOptions.cachePrefix || 'gas_swr_';

  async function fetchWithTimeout(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, redirect: 'follow', signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function requestWithRetry(url, options) {
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetchWithTimeout(url, options);
        const text = await res.text();
        try {
          return JSON.parse(text);
        } catch {
          throw new Error(`Respons server bukan JSON (HTTP ${res.status}). Pastikan deployment GAS = Anyone.`);
        }
      } catch (err) {
        lastError = err;
        const isLast = attempt === maxRetries;
        if (isLast) break;
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
      }
    }
    return {
      ok: false,
      data: null,
      error: { code: 'NETWORK_ERROR', message: lastError ? lastError.message : 'Koneksi gagal.' },
      meta: {},
    };
  }

  function readLocal(key) {
    try {
      const raw = localStorage.getItem(cachePrefix + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeLocal(key, data) {
    try {
      localStorage.setItem(cachePrefix + key, JSON.stringify({ at: Date.now(), data }));
    } catch {
      // Abaikan jika storage penuh atau private browsing
    }
  }

  return {
    /**
     * Panggil GET endpoint GAS.
     * Jika `swrKey` & `onStale` diberikan, data lama dari localStorage langsung dikirim instan
     * sambil data segar diambil di latar belakang.
     */
    async get(action, params = {}, options = {}) {
      const { swrKey, onStale } = options;
      if (swrKey && typeof onStale === 'function') {
        const cached = readLocal(swrKey);
        if (cached) onStale(cached.data, cached.at);
      }

      const url = new URL(baseUrl);
      url.searchParams.set('action', action);
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
      });

      const result = await requestWithRetry(url.toString(), { method: 'GET' });
      if (result.ok && swrKey) writeLocal(swrKey, result.data);
      return result;
    },

    /**
     * Panggil POST endpoint GAS secara CORS-safe (tanpa preflight OPTIONS).
     */
    async post(action, payload = {}, options = {}) {
      const body = { action, payload };
      if (options.token) body._token = options.token;

      return requestWithRetry(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
      });
    },
  };
}

if (typeof window !== 'undefined') {
  window.createGasClient = createGasClient;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createGasClient };
}
