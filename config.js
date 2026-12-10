const LUAR_CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzLNJhikiKg6ry0vqHr1GeOIx_SQlYOciBitdE3ZWmc_YPSdMXE3-tnM7P9zYNO4g/exec'
};

async function apiGet(action, params = {}) {
  const url = new URL(LUAR_CONFIG.APPS_SCRIPT_URL);
  url.searchParams.set('action', action);
  Object.keys(params).forEach(k => {
    if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
      url.searchParams.set(k, params[k]);
    }
  });
  const resp = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
  return resp.json();
}

async function apiPost(action, payload = {}) {
  const resp = await fetch(LUAR_CONFIG.APPS_SCRIPT_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, payload })
  });
  return resp.json();
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}