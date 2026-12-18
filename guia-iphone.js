// Guia de instalação no iPhone — Luar do São João 2027
(function () {
  var ua = navigator.userAgent;
  var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var instalado = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  if (!ios || instalado) return;

  var dentroDeOutroApp = /Instagram|FBAN|FBAV|Line\//i.test(ua);
  var compartilhar = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1B3B96" stroke-width="2.4" style="vertical-align:-4px"><path d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2"/></svg>';

  var passos = dentroDeOutroApp
    ? ['Toque no menu <b>•••</b> deste aplicativo.', 'Escolha <b>Abrir no Safari</b> (ou no navegador).', 'Siga o guia que vai aparecer lá.']
    : ['Toque em <b>Compartilhar</b> ' + compartilhar + '<br><small>Não achou? Toque primeiro nos <b>•••</b></small>',
       'Role e toque em <b>Adicionar à Tela de Início</b> ➕',
       'Toque em <b>Adicionar</b>.',
       'Feche o Safari e abra o app <b>Luar 27</b> pelo ícone na tela inicial. Entre com o CPF por lá, em tela cheia. ❤️'];

  function abrirGuia() {
    if (document.getElementById('guiaIphone')) return;
    var fundo = document.createElement('div');
    fundo.id = 'guiaIphone';
    fundo.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(20,12,8,.7);display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom))';
    fundo.innerHTML =
      '<div style="width:100%;max-width:400px;max-height:100%;overflow:auto;background:#FFFDF9;border:3px solid #1B3B96;border-radius:20px;padding:18px;color:#2B211B;font-size:16px;line-height:1.4">' +
        '<h2 style="margin:0 0 12px;color:#1B3B96;font-size:19px;text-align:center">Instale a Luar no seu iPhone</h2>' +
        passos.map(function (p, i) {
          return '<div style="display:flex;gap:10px;margin-bottom:12px"><b style="flex:0 0 28px;height:28px;border-radius:50%;background:#F5C419;text-align:center;line-height:28px">' + (i + 1) + '</b><div>' + p + '</div></div>';
        }).join('') +
        '<button type="button" style="width:100%;min-height:44px;border:0;border-radius:12px;background:#1B3B96;color:#fff;font-weight:800;font-size:16px">Entendi</button>' +
      '</div>';
    fundo.querySelector('button').onclick = function () { fundo.remove(); };
    document.body.appendChild(fundo);
  }

  // O botão "Instalar App Componente" passa a abrir este guia no iPhone
  window.instalarAppComponente = abrirGuia;
  // E o guia já aparece sozinho quando a página abre
  abrirGuia();
})();
