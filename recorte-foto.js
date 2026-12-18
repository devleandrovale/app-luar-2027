// Recorte da foto da carteirinha — Luar do São João 2027
// Substitui a troca de foto: o participante escolhe a imagem, enquadra no círculo e só então salva.
(function () {
  var V = Math.min(window.innerWidth - 56, 320); // lado da área de recorte (px)

  // 'arquivo' pode ser um arquivo escolhido ou o endereço (data:/http) de uma foto já cadastrada
  function abrirRecorte(arquivo, aoSalvar) {
    var ehArquivo = typeof arquivo !== 'string';
    var url = ehArquivo ? URL.createObjectURL(arquivo) : arquivo;
    var soltar = function () { if (ehArquivo) URL.revokeObjectURL(url); };
    var img = new Image();
    if (!ehArquivo && url.indexOf('data:') !== 0) img.crossOrigin = 'anonymous';
    img.onerror = function () { soltar(); (window.mostrarAvisoCard || window.abrirAvisoModal)('Não foi possível abrir essa imagem.', 'Foto'); };
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, fonte = img, mostrada = url;
      if (Math.max(w, h) > 1600) {              // foto de câmera é pesada: reduz antes de editar
        var k = 1600 / Math.max(w, h), cv = document.createElement('canvas');
        cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        fonte = cv; w = cv.width; h = cv.height;
        mostrada = cv.toDataURL('image/jpeg', 0.92);
      }
      var min = V / Math.min(w, h);          // menor zoom: a imagem cobre toda a área
      var zoom = 1, x = 0, y = 0;

      var f = document.createElement('div');
      f.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#F7EFE1;display:flex;flex-direction:column;align-items:center;padding:calc(5vh + env(safe-area-inset-top)) 16px 16px;overflow:auto;font-family:inherit;text-align:center';
      f.innerHTML =
        '<h2 style="margin:0 0 6px;color:#1B3B96;font-weight:900;font-size:1.2rem">Ajustar foto</h2>' +
        '<p style="margin:0 0 14px;color:#44403C;font-size:.88rem">Arraste para posicionar e use o controle para aproximar.</p>' +
        '<div class="area" style="position:relative;width:' + V + 'px;height:' + V + 'px;overflow:hidden;border-radius:16px;background:#222;touch-action:none;cursor:grab">' +
          '<img src="' + mostrada + '" alt="" draggable="false" style="will-change:transform;position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none">' +
          '<div style="position:absolute;inset:0;background:radial-gradient(circle closest-side,transparent calc(100% - 3px),#F5C419 calc(100% - 3px),#F5C419 100%,rgba(20,12,8,.6) 100%);pointer-events:none"></div>' +
        '</div>' +
        '<input class="zoom" type="range" min="1" max="4" step="0.01" value="1" style="width:' + V + 'px;margin:18px 0 14px">' +
        '<button class="ok" type="button" style="width:100%;max-width:' + V + 'px;min-height:48px;border:0;border-radius:12px;background:#1B3B96;color:#fff;font-weight:900;font-size:1rem;font-family:inherit">Salvar foto</button>' +
        '<button class="no" type="button" style="margin-top:6px;padding:14px 28px;touch-action:manipulation;background:none;border:0;color:#1B3B96;font-weight:800;text-decoration:underline;font-family:inherit">Cancelar</button>';
      var area = f.querySelector('.area'), im = f.querySelector('img'), zr = f.querySelector('.zoom');

      function limitar() {
        var s = min * zoom;
        x = Math.min(0, Math.max(V - w * s, x));
        y = Math.min(0, Math.max(V - h * s, y));
      }
      function desenhar() {
        limitar();
        im.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (min * zoom) + ')';
      }
      function mudarZoom(novo) {  // aproxima em torno do centro da área
        novo = Math.min(4, Math.max(1, novo));
        var s0 = min * zoom, s1 = min * novo, cx = (V / 2 - x) / s0, cy = (V / 2 - y) / s0;
        zoom = novo; x = V / 2 - cx * s1; y = V / 2 - cy * s1; zr.value = zoom; desenhar();
      }
      // centraliza no início
      x = (V - w * min) / 2; y = (V - h * min) / 2; desenhar();

      var ponteiros = {}, ultDist = 0;
      area.onpointerdown = function (e) { area.setPointerCapture(e.pointerId); ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY }; ultDist = 0; };
      area.onpointermove = function (e) {
        var p = ponteiros[e.pointerId]; if (!p) return;
        var ids = Object.keys(ponteiros);
        if (ids.length === 2) {               // pinça com dois dedos
          ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
          var a = ponteiros[ids[0]], b = ponteiros[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (ultDist) mudarZoom(zoom * d / ultDist);
          ultDist = d; return;
        }
        x += e.clientX - p.x; y += e.clientY - p.y; ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY }; desenhar();
      };
      area.onpointerup = area.onpointercancel = function (e) { delete ponteiros[e.pointerId]; ultDist = 0; };
      zr.oninput = function () { mudarZoom(parseFloat(zr.value)); };

      function fechar() { f.remove(); soltar(); }
      f.querySelector('.no').onclick = fechar;
      f.querySelector('.ok').onclick = function () {
        var s = min * zoom, c = document.createElement('canvas');
        c.width = c.height = 480;
        c.getContext('2d').drawImage(fonte, -x / s, -y / s, V / s, V / s, 0, 0, 480, 480);
        var foto = c.toDataURL('image/jpeg', 0.85);
        fechar();
        aoSalvar(foto);
      };
      document.body.appendChild(f);
    };
    img.src = url;
  }

  window.abrirRecorteFoto = abrirRecorte; // usado também pelo painel da coordenação

  async function salvarFotoCarteirinha(foto) {
    var chave = obterCpfTravado();
    document.getElementById('cFoto').src = foto;
    try {
      var resp = await apiPost('atualizarFotoComponentePortal', { cpf: chave, fotoBase64: foto });
      if (resp && resp.ok) {
        if (resp.fotoDataUri) document.getElementById('cFoto').src = resp.fotoDataUri;
        mostrarAvisoCard('Foto da carteirinha atualizada com sucesso!', 'Foto Atualizada');
      } else {
        mostrarAvisoCard((resp && resp.error) || 'Erro ao salvar foto.', 'Erro');
      }
    } catch (err) {
      mostrarAvisoCard('Não foi possível salvar a foto: ' + err.message, 'Erro');
    }
  }

  // Botão "Ajustar foto atual" (só existe no app da carteirinha)
  var entrada = document.getElementById('inputTrocarFotoGaleria');
  if (entrada && entrada.closest('label')) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-light btn-sm';
    b.style.cssText = 'width:100%;margin-top:8px';
    b.textContent = '✂️ Ajustar / recortar foto atual';
    b.onclick = function () {
      var atual = document.getElementById('cFoto').src;
      if (!obterCpfTravado()) { document.getElementById('modalVincularCpf').classList.add('open'); return; }
      if (!atual || /icone-app\.png/.test(atual)) {
        mostrarAvisoCard('Você ainda não tem uma foto. Use "Trocar Foto da Galeria" para enviar uma.', 'Sem foto');
        return;
      }
      abrirRecorte(atual, salvarFotoCarteirinha);
    };
    entrada.closest('label').parentNode.appendChild(b);
  }

  // Mesmo nome da função original do card.html (o botão "Trocar Foto da Galeria" continua igual)
  window.trocarFotoGaleria = function (input) {
    if (!input.files || !input.files[0]) return;
    var chave = obterCpfTravado();
    var arquivo = input.files[0];
    input.value = '';
    if (!chave) { document.getElementById('modalVincularCpf').classList.add('open'); return; }

    abrirRecorte(arquivo, salvarFotoCarteirinha);
  };
})();
