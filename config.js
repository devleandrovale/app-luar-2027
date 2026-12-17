const LUAR_CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzLNJhikiKg6ry0vqHr1GeOIx_SQlYOciBitdE3ZWmc_YPSdMXE3-tnM7P9zYNO4g/exec'
};

// Endereço das funções do site no Wix
const URL_WIX = 'https://www.teresinashowpi.com.br/_functions/';

async function chamar(url, corpo) {
  const resp = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(corpo)
  });
  return resp.json();
}

function ler(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

async function pedirCodigo(cpf) {
  const envio = await chamar(URL_WIX + 'solicitarCodigo', { cpf });
  if (!envio.ok) { alert(envio.mensagem); return false; }
  let aviso = 'Código enviado para o e-mail cadastrado na inscrição (' + envio.email + '). Veja também a aba Promoções.';
  for (;;) {
    const codigo = prompt(aviso);
    if (codigo === null) return false;
    const r = await chamar(URL_WIX + 'confirmarCodigo', { pedido: envio.pedido, codigo: codigo.trim() });
    if (r.ok) { gravar('luar_sessao', r.sessao); return true; }
    aviso = r.mensagem;
  }
}

async function apiPost(action, payload = {}) {
  const enviar = () => chamar(LUAR_CONFIG.APPS_SCRIPT_URL, {
    action,
    payload: { ...payload, chave: ler('luar_chave'), sessao: ler('luar_sessao') }
  });
  let r = await enviar();
  if (r.precisaSenha) {
    const senha = prompt('Senha da coordenação:');
    if (senha) { gravar('luar_chave', senha); r = await enviar(); }
  } else if (r.precisaCodigo) {
    const cpf = String(payload.cpf || '').replace(/\D/g, '');
    if (cpf && await pedirCodigo(cpf)) r = await enviar();
  }
  return r;
}

async function apiGet(action, params = {}) {
  return apiPost(action, params);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
