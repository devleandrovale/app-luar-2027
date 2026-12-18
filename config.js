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
function gravar(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }

// Capa: esconde o app até a entrada ser confirmada
function mostrarCapa() {
  if (document.getElementById('luarCapa')) return;
  const c = document.createElement('div');
  c.id = 'luarCapa';
  c.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#F7EFE1;display:flex;align-items:center;justify-content:center';
  c.style.flexDirection = 'column';
  c.innerHTML = '<style>@keyframes luarGira{to{transform:rotate(360deg)}}</style>' +
    '<img src="./logo-login.png" alt="" style="width:80%;max-width:320px;height:auto">' +
    '<div style="margin-top:26px;width:30px;height:30px;border:4px solid #D9CDB4;border-top-color:#1B3B96;border-radius:50%;animation:luarGira .8s linear infinite"></div>' +
    '<div style="margin-top:12px;color:#1B3B96;font:800 .9rem sans-serif">Entrando...</div>';
  (document.body || document.documentElement).appendChild(c);
}
function tirarCapa() { const c = document.getElementById('luarCapa'); if (c) c.remove(); }
const instalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let liberado = false; // depois da primeira entrada confirmada, a capa não volta mais
if (!document.getElementById('boxInstalarAppComp') || (instalado && ler('luar2027_cpf_travado'))) mostrarCapa();

// Resposta imediata nos botões: sem atraso de toque, efeito ao apertar e barra de progresso enquanto o servidor responde
(function () {
  const st = document.createElement('style');
  st.textContent = 'button,.btn,.nav-item,label.btn,a.btn{touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.btn:active,.nav-item:active{transform:scale(.97);opacity:.85}' +
    '#luarBarra{position:fixed;left:0;top:0;height:4px;width:100%;z-index:100002;background:linear-gradient(90deg,#F5C419,#D9381E,#1B3B96);background-size:200% 100%;animation:luarBarra 1s linear infinite;display:none}' +
    '@keyframes luarBarra{to{background-position:-200% 0}}';
  document.head.appendChild(st);
})();
let pedidosAbertos = 0;
function barraProgresso(delta) {
  pedidosAbertos = Math.max(0, pedidosAbertos + delta);
  let b = document.getElementById('luarBarra');
  if (!b) { b = document.createElement('div'); b.id = 'luarBarra'; document.body.appendChild(b); }
  b.style.display = pedidosAbertos ? 'block' : 'none';
}

const emCurso = {};
function uma(chave, fazer) {
  return emCurso[chave] || (emCurso[chave] = fazer().finally(() => { delete emCurso[chave]; }));
}

// Tela de aplicativo (no lugar da caixinha do navegador). Fica aberta até confirmar ou voltar.
function janela(o) {
  return new Promise(resolve => {
    const f = document.createElement('div');
    f.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#F7EFE1;display:flex;flex-direction:column;align-items:center;padding:calc(7vh + env(safe-area-inset-top)) 16px 16px;overflow:auto;font-family:inherit';
    const link = 'background:none;border:0;color:#1B3B96;font-weight:800;font-size:.85rem;text-decoration:underline;padding:8px;font-family:inherit';
    f.innerHTML =
      '<img src="./logo-login.png" alt="Teresina Show e Luar do São João" style="width:100%;max-width:320px;height:auto;margin-bottom:20px">' +
      '<div style="width:100%;max-width:380px;background:#FFFDF9;border:2.5px solid #1B3B96;border-radius:20px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.35);text-align:center">' +
        '<div style="background:#1B3B96;color:#fff;padding:16px 14px;font-weight:900;font-size:1.1rem">' + o.titulo + '</div>' +
        '<div style="padding:20px 18px 14px">' +
          '<p style="margin:0 0 14px;font-size:.92rem;line-height:1.45;color:#44403C">' + o.texto + '</p>' +
          '<input type="' + (o.codigo ? 'text' : 'password') + '" ' + (o.codigo ? 'inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"' : 'autocomplete="current-password" placeholder="Senha"') +
            ' style="width:100%;box-sizing:border-box;height:52px;border:2.5px solid #1B3B96;border-radius:12px;background:#fff;text-align:center;font-size:' + (o.codigo ? '1.6rem' : '1.1rem') + ';font-weight:800;' + (o.codigo ? 'letter-spacing:8px;' : '') + 'font-family:inherit">' +
          '<div class="e" style="min-height:20px;margin:8px 0 6px;font-size:.84rem;font-weight:700;color:#DC2626"></div>' +
          '<button class="ok" type="button" style="width:100%;min-height:48px;border:0;border-radius:12px;background:#1B3B96;color:#fff;font-weight:900;font-size:1rem;font-family:inherit">' + o.botao + '</button>' +
          (o.reenviar ? '<button class="re" type="button" style="' + link + '">Reenviar código</button>' : '') +
          (o.semVoltar ? '' : '<button class="vo" type="button" style="' + link + '">Voltar</button>') +
        '</div></div>';
    const campo = f.querySelector('input'), erro = f.querySelector('.e'), botao = f.querySelector('.ok');
    const dizer = (t, cor) => { erro.textContent = t || ''; erro.style.color = cor || '#DC2626'; };
    const fechar = v => { f.remove(); resolve(v); };
    async function enviar() {
      const v = campo.value.trim();
      if (!v) return dizer(o.vazio);
      botao.disabled = true; botao.textContent = 'Verificando...'; dizer('');
      let m; try { m = await o.validar(v); } catch (e) { m = 'Sem conexão. Tente novamente.'; }
      botao.disabled = false; botao.textContent = o.botao;
      if (m) { dizer(m); campo.select(); } else fechar(v);
    }
    botao.onclick = enviar;
    campo.onkeydown = e => { if (e.key === 'Enter') enviar(); };
    if (o.codigo) campo.oninput = () => { campo.value = campo.value.replace(/\D/g, '').slice(0, 6); };
    const re = f.querySelector('.re');
    if (re) re.onclick = async () => {
      dizer('Enviando...', '#44403C');
      const m = await o.reenviar();
      dizer(m || 'Novo código enviado!', m ? '#DC2626' : '#15803D');
    };
    const vo = f.querySelector('.vo');
    if (vo) vo.onclick = () => fechar(null);
    document.body.appendChild(f);
    setTimeout(() => campo.focus(), 60);
  });
}

async function pedirSenha() {
  return janela({
    titulo: 'Coordenação Administrativa',
    texto: 'Digite a senha da coordenação para acessar o painel.',
    botao: 'Entrar', vazio: 'Digite a senha.', semVoltar: true,
    validar: async s => {
      const r = await chamar(LUAR_CONFIG.APPS_SCRIPT_URL, { action: 'verificarChave', payload: { chave: s } });
      if (!r.ok) return 'Senha incorreta.';
      gravar('luar_chave', s);
      return null;
    }
  });
}

// Retorna true (confirmado), false (voltou) ou um texto de erro
async function pedirCodigo(cpf) {
  let p = null;
  try { p = JSON.parse(ler('luar_pendente')); } catch (e) {}
  // Se o app foi fechado ao ir ver o e-mail, retoma o mesmo código (vale 10 minutos)
  if (!p || p.cpf !== cpf || Date.now() - p.t > 9 * 60000) {
    const e = await chamar(URL_WIX + 'solicitarCodigo', { cpf });
    if (!e.ok) return e.mensagem;
    p = { cpf, pedido: e.pedido, email: e.email, t: Date.now() };
    gravar('luar_pendente', JSON.stringify(p));
  }
  const confirmado = await janela({
    titulo: 'Carteirinha Luar 2027',
    texto: 'Digite o código de 6 dígitos que enviamos para o e-mail cadastrado na sua inscrição (' + p.email + '). Não chegou? Veja também a aba Promoções ou o spam.',
    codigo: true, botao: 'Confirmar', vazio: 'Digite os 6 números do código.',
    validar: async c => {
      const r = await chamar(URL_WIX + 'confirmarCodigo', { pedido: p.pedido, codigo: c });
      if (!r.ok) return r.mensagem;
      gravar('luar_sessao', r.sessao);
      gravar('luar_pendente', '');
      return null;
    },
    reenviar: async () => {
      const e = await chamar(URL_WIX + 'solicitarCodigo', { cpf });
      if (!e.ok) return e.mensagem;
      p = { cpf, pedido: e.pedido, email: e.email, t: Date.now() };
      gravar('luar_pendente', JSON.stringify(p));
      return null;
    }
  });
  return confirmado !== null;
}

async function apiPost(action, payload = {}) {
  if (!liberado) mostrarCapa();
  barraProgresso(1);
  try {
    return await apiPostInterno(action, payload);
  } finally {
    barraProgresso(-1);
    tirarCapa();
  }
}

async function apiPostInterno(action, payload) {
  const enviar = () => chamar(LUAR_CONFIG.APPS_SCRIPT_URL, {
    action,
    payload: { ...payload, chave: ler('luar_chave'), sessao: ler('luar_sessao') }
  });
  let r = await enviar();
  if (r.precisaSenha) {
    if (await uma('senha', pedirSenha)) r = await enviar();
  } else if (r.precisaCodigo) {
    const cpf = String(payload.cpf || '').replace(/\D/g, '');
    if (cpf) {
      const res = await uma('codigo' + cpf, () => pedirCodigo(cpf));
      if (res === true) r = await enviar();
      else if (res) r = { ok: false, message: res };
    }
  }
  if (!r.precisaSenha && !r.precisaCodigo) liberado = true;
  return r;
}

async function apiGet(action, params = {}) {
  return apiPost(action, params);
}

// Depois de instalar (Android), manda a pessoa abrir o app pelo ícone: no navegador sempre aparecem o endereço e o título
window.addEventListener('appinstalled', function () {
  if (!document.getElementById('boxInstalarAppComp')) return;
  const f = document.createElement('div');
  f.style.cssText = 'position:fixed;inset:0;z-index:100001;background:#F7EFE1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:inherit';
  f.innerHTML = '<img src="./logo-login.png" alt="" style="width:100%;max-width:320px;height:auto;margin-bottom:24px">' +
    '<h2 style="margin:0 0 10px;color:#1B3B96;font-weight:900">App instalado! 🎉</h2>' +
    '<p style="margin:0;max-width:320px;color:#44403C;line-height:1.45">Agora feche esta página e abra o app <b>Luar 27</b> pelo ícone na tela inicial do seu celular. Entre com o CPF por lá, em tela cheia.</p>';
  document.body.appendChild(f);
});

// Botão "Sair deste aparelho" (só aparece no app da carteirinha)
function sairDesteAparelho() {
  const f = document.createElement('div');
  f.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#F7EFE1;display:flex;flex-direction:column;align-items:center;padding:calc(7vh + env(safe-area-inset-top)) 16px 16px;overflow:auto;font-family:inherit';
  const bt = 'width:100%;min-height:48px;border-radius:12px;font-weight:900;font-size:1rem;font-family:inherit;';
  f.innerHTML =
    '<img src="./logo-login.png" alt="" style="width:100%;max-width:320px;height:auto;margin-bottom:20px">' +
    '<div style="width:100%;max-width:380px;background:#FFFDF9;border:2.5px solid #1B3B96;border-radius:20px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,.35);text-align:center">' +
      '<div style="background:#1B3B96;color:#fff;padding:16px 14px;font-weight:900;font-size:1.1rem">Sair deste aparelho</div>' +
      '<div style="padding:20px 18px">' +
        '<p style="margin:0 0 16px;font-size:.92rem;line-height:1.45;color:#44403C">Para ver a carteirinha de novo, você vai precisar de um novo código enviado ao seu e-mail.</p>' +
        '<button class="sim" type="button" style="' + bt + 'border:0;background:#1B3B96;color:#fff">Sair</button>' +
        '<button class="nao" type="button" style="' + bt + 'margin-top:8px;border:2px solid #1B3B96;background:#fff;color:#1B3B96">Cancelar</button>' +
      '</div></div>';
  f.querySelector('.nao').onclick = () => f.remove();
  f.querySelector('.sim').onclick = () => {
    ['luar_sessao', 'luar_chave', 'luar_pendente', 'luar2027_cpf_travado', 'luar2027_profile_cache'].forEach(k => gravar(k, ''));
    location.reload();
  };
  document.body.appendChild(f);
}

(function () {
  const app = document.getElementById('appPrincipalComponente');
  if (!app) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Sair deste aparelho';
  b.style.cssText = 'display:block;margin:18px auto 0;padding:10px 16px;background:none;border:0;color:#1B3B96;font-weight:800;font-size:.85rem;text-decoration:underline;font-family:inherit';
  b.onclick = sairDesteAparelho;
  app.appendChild(b);
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
