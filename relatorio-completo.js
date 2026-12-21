// Relatório "Cadastro Completo dos Componentes" — horizontal, com a identidade da temporada
(function () {
  var L = 1123, A = 794;                       // página A4 horizontal em pixels (96 dpi)
  var MESES = ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06'];
  var ROT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];

  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var dataBR = function (iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; };
  var cpfBR = function (v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : (d || '—'); };
  var cepBR = function (v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : (d || ''); };

  var CSS =
    '.rc-pagina{position:relative;width:' + L + 'px;height:' + A + 'px;background:#FFFDF9;overflow:hidden;font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif;color:#1A1614;box-sizing:border-box}' +
    '.rc-bunting{display:flex;height:10px}.rc-bunting i{flex:none;width:24px;height:10px}' +
    '.rc-topo{display:flex;align-items:center;gap:18px;padding:12px 24px 8px}' +
    '.rc-topo img{height:60px;width:auto}.rc-topo.menor img{height:38px}' +
    '.rc-titulo{flex:1}' +
    '.rc-titulo h1{margin:0;font-family:Anton,"Arial Narrow",Arial,sans-serif;font-weight:400;font-size:27px;letter-spacing:.8px;color:#1B3B96;text-transform:uppercase;line-height:1.1}' +
    '.menor .rc-titulo h1{font-size:19px}' +
    '.rc-fita{display:inline-block;background:#C8190F;color:#F5C419;font-weight:800;font-size:13px;letter-spacing:1px;text-transform:uppercase;padding:3px 16px;margin-left:12px;vertical-align:middle;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 50%,100% 100%,0 100%,8px 50%)}' +
    '.rc-tags{margin-top:4px;font-size:12px;font-weight:700;color:#57534E}' +
    '.rc-tab{width:' + (L - 48) + 'px;margin:0 24px;border-collapse:collapse;table-layout:fixed}' +
    '.rc-tab th{background:#1B3B96;color:#F5C419;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;padding:6px 5px;text-align:left;border:1px solid #1B3B96}' +
    '.rc-tab td{font-size:11px;line-height:1.2;padding:5px 5px;border:1px solid #E5D5B7;vertical-align:middle;word-wrap:break-word}' +
    '.rc-tab tr.par td{background:#F7EFE1}' +
    '.rc-n{text-align:center;font-weight:800;color:#1B3B96}' +
    '.rc-nome b{display:block;font-size:12px;color:#1B3B96}.rc-nome i{font-style:normal;font-weight:800;color:#D9381E}.rc-nome small{display:block;color:#57534E;font-size:10px}' +
    '.rc-sub{display:block;color:#57534E;font-size:10px}' +
    '.rc-m{display:flex;gap:2px;align-items:center}.rc-m span{flex:1;height:18px;line-height:18px;text-align:center;font-size:10px;font-weight:800;border-radius:3px}' +
    '.rc-m .ok{background:#15803D;color:#fff}.rc-m .no{background:#E7E5E4;color:#A8A29E}.rc-m .tot{flex:none;width:30px;background:#1B3B96;color:#F5C419}' +
    '.rc-th-m{display:flex;gap:2px;letter-spacing:0}.rc-th-m span{flex:1;min-width:0;text-align:center;font-size:9px;font-weight:700;text-transform:none}.rc-th-m .tot{flex:none;width:30px}' +
    '.rc-rodape{position:absolute;left:24px;right:24px;bottom:8px;display:flex;justify-content:space-between;align-items:center;border-top:2px solid #F5C419;padding-top:5px;font-size:11px;font-weight:800;color:#1B3B96}' +
    '.rc-rodape span:last-child{color:#57534E;font-weight:700}';

  function garantirEstilos() {
    if (document.getElementById('rcEstilos')) return;
    var st = document.createElement('style'); st.id = 'rcEstilos'; st.textContent = CSS; document.head.appendChild(st);
    var f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@600;700;800&display=swap';
    document.head.appendChild(f);
  }

  function carregarScript(src, pronto) {
    if (pronto()) return Promise.resolve();
    return new Promise(function (ok, falha) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { falha(new Error('Não foi possível carregar o gerador de PDF. Verifique a conexão.')); };
      document.head.appendChild(s);
    });
  }

  function filtrar() {
    var papel = document.getElementById('relPapel').value, status = document.getElementById('relStatus').value, zona = document.getElementById('relZona').value;
    var pagas = {};
    (STATE.mensalidades || []).forEach(function (m) {
      if (String(m.StatusPagamento) === 'Pago') (pagas[String(m.ID_Componente)] = pagas[String(m.ID_Componente)] || {})[String(m.MesReferencia).slice(0, 7)] = true;
    });
    var lista = STATE.componentes.filter(function (c) {
      return (papel === 'TODOS' || c.Papel === papel) && (status === 'TODOS' || c.Status === status) && (zona === 'TODAS' || c.Zona === zona);
    }).sort(function (a, b) { return String(a.NomeCompleto).localeCompare(String(b.NomeCompleto), 'pt-BR'); });
    return { lista: lista, pagas: pagas, tags: ['Função: ' + (papel === 'TODOS' ? 'todas' : papel), 'Status: ' + (status === 'TODOS' ? 'todos' : status), 'Zona: ' + (zona === 'TODAS' ? 'todas' : zona)] };
  }

  function linha(c, i, pagas) {
    var p = pagas[String(c.ID)] || {}, n = MESES.filter(function (m) { return p[m]; }).length;
    var celulas = MESES.map(function (m, k) { return '<span class="' + (p[m] ? 'ok' : 'no') + '">' + (p[m] ? '✓' : '·') + '</span>'; }).join('') + '<span class="tot">' + n + '/6</span>';
    var end = c.Endereco ? esc(c.Endereco) : '—';
    var cep = cepBR(c.CEP);
    return '<tr class="' + (i % 2 ? 'par' : '') + '">' +
      '<td class="rc-n">' + (i + 1) + '</td>' +
      '<td class="rc-nome"><b>' + esc(c.NomeCompleto) + '</b>' + (c.Apelido ? '<i>“' + esc(c.Apelido) + '”</i>' : '') + '<small>' + esc(c.Papel || '') + ' • ' + esc(c.Status || '') + '</small></td>' +
      '<td>' + dataBR(c.DataNascimento) + '<span class="rc-sub">' + (c.Idade !== '' && c.Idade != null ? esc(c.Idade) + ' anos' : '') + '</span></td>' +
      '<td>' + cpfBR(c.CPF) + '</td>' +
      '<td>' + esc(c.Telefone || '—') + '</td>' +
      '<td>' + end + (cep ? '<span class="rc-sub">CEP ' + cep + '</span>' : '') + '</td>' +
      '<td><b>' + esc(c.Bairro || '—') + '</b><span class="rc-sub">' + esc(c.Zona || '') + '</span></td>' +
      '<td><div class="rc-m">' + celulas + '</div></td></tr>';
  }

  var CABECALHO = '<thead><tr><th style="width:30px;text-align:center">Nº</th><th style="width:205px">Componente</th><th style="width:88px">Nascimento</th><th style="width:100px">CPF</th><th style="width:104px">Contato</th><th style="width:190px">Endereço / CEP</th><th style="width:118px">Bairro / Zona</th>' +
    '<th><div class="rc-th-m">' + ROT.map(function (r) { return '<span>' + r + '</span>'; }).join('') + '<span class="tot">Qtd</span></div></th></tr></thead>';

  function criarPagina(primeira, dados) {
    var p = document.createElement('div'); p.className = 'rc-pagina';
    var data = new Date().toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', dateStyle: 'short', timeStyle: 'short' });
    var cores = ['#D9381E', '#F5C419', '#1B3B96', '#E6009E'], faixa = '';
    for (var q = 0; q < Math.ceil(L / 24); q++) faixa += '<i style="background:' + cores[q % 4] + '"></i>';
    p.innerHTML = '<div class="rc-bunting">' + faixa + '</div>' +
      '<div class="rc-topo' + (primeira ? '' : ' menor') + '"><img src="./logo-login.png" alt="">' +
        '<div class="rc-titulo"><h1>Relatório Completo de Componentes<span class="rc-fita">Temporada 2027</span></h1>' +
        (primeira ? '<div class="rc-tags">' + esc(dados.lista.length + ' componente(s) • ' + dados.tags.join(' • ') + ' • Emitido em ' + data) + '</div>' : '') + '</div></div>' +
      '<table class="rc-tab">' + CABECALHO + '<tbody></tbody></table>' +
      '<div class="rc-rodape"><span>Cultura viva no coração de quem ama o São João • Luar do São João 2027</span><span class="rc-pg"></span></div>';
    return p;
  }

  // Monta as páginas: cada linha vai para a página atual até acabar o espaço
  function montarPaginas(dados) {
    var medida = document.createElement('div');
    medida.style.cssText = 'position:absolute;left:-99999px;top:0';
    document.body.appendChild(medida);
    var paginas = [], atual = null, tbody = null, i = 0;
    function nova() { atual = criarPagina(paginas.length === 0, dados); medida.appendChild(atual); tbody = atual.querySelector('tbody'); paginas.push(atual); }
    nova();
    dados.lista.forEach(function (c, idx) {
      tbody.insertAdjacentHTML('beforeend', linha(c, idx, dados.pagas));
      var fim = atual.querySelector('.rc-tab').getBoundingClientRect().bottom - atual.getBoundingClientRect().top;
      if (fim > A - 40 && tbody.rows.length > 1) {   // não coube: vai para a próxima página
        var ultima = tbody.rows[tbody.rows.length - 1];
        tbody.removeChild(ultima);
        nova();
        tbody.appendChild(ultima);
      }
    });
    paginas.forEach(function (p, k) { p.querySelector('.rc-pg').textContent = 'Página ' + (k + 1) + ' de ' + paginas.length; });
    paginas.forEach(function (p) { medida.removeChild(p); });
    document.body.removeChild(medida);
    return paginas;
  }

  async function preparar() {
    garantirEstilos();
    if (document.fonts && document.fonts.load) {
      try { await Promise.all([document.fonts.load('400 20px Anton'), document.fonts.load('800 14px "Barlow Condensed"')]); } catch (e) {}
    }
    var dados = filtrar();
    if (!dados.lista.length) throw new Error('Nenhum componente com os filtros escolhidos.');
    return montarPaginas(dados);
  }

  async function ocupado(btn, texto, fazer) {
    var rotulo = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = texto; }
    try { await fazer(); }
    catch (e) { abrirAvisoModal(e.message || 'Não foi possível gerar o relatório.', 'Relatório'); }
    finally { if (btn) { btn.disabled = false; btn.textContent = rotulo; } }
  }

  window.cadastroCompletoVisualizar = function (btn) {
    return ocupado(btn, 'Carregando...', async function () {
      var paginas = await preparar();
      var t = document.createElement('div');
      t.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#E5E7EB;display:flex;flex-direction:column;font-family:inherit';
      t.innerHTML =
        '<div style="background:#1B3B96;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;display:flex;align-items:center;gap:8px">' +
          '<strong style="flex:1;font-size:1rem">Cadastro completo • ' + paginas.length + ' página(s)</strong>' +
          '<button type="button" class="pdf" style="border:0;border-radius:10px;background:#F5C419;color:#1B3B96;font-weight:900;padding:9px 12px;font-family:inherit">📥 Baixar PDF</button>' +
          '<button type="button" class="x" style="border:2px solid #fff;border-radius:10px;background:none;color:#fff;font-weight:900;padding:7px 12px;font-family:inherit">Fechar</button>' +
        '</div><div class="rol" style="flex:1;overflow:auto;padding:10px"></div>';
      var rol = t.querySelector('.rol');
      document.body.appendChild(t);
      var esc1 = Math.min(1, (rol.clientWidth - 20) / L);
      paginas.forEach(function (p) {
        var caixa = document.createElement('div');
        caixa.style.cssText = 'margin:0 auto 12px;box-shadow:0 2px 10px rgba(0,0,0,.25);overflow:hidden;width:' + (L * esc1) + 'px;height:' + (A * esc1) + 'px';
        p.style.transformOrigin = '0 0'; p.style.transform = 'scale(' + esc1 + ')';
        caixa.appendChild(p); rol.appendChild(caixa);
      });
      t.querySelector('.x').onclick = function () { t.remove(); };
      t.querySelector('.pdf').onclick = function () { cadastroCompletoPDF(t.querySelector('.pdf')); };
    });
  };

  window.cadastroCompletoPDF = function (btn) {
    return ocupado(btn, '⏳ Gerando PDF...', async function () {
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', function () { return window.html2canvas; });
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', function () { return window.jspdf; });
      var paginas = await preparar();
      var veu = document.createElement('div');
      veu.style.cssText = 'position:fixed;inset:0;z-index:100001;background:#F7EFE1;display:flex;align-items:center;justify-content:center;color:#1B3B96;font-weight:900;font-size:1.1rem';
      veu.textContent = '⏳ Gerando PDF...';
      var palco = document.createElement('div');
      palco.style.cssText = 'position:fixed;left:0;top:0;z-index:100000';
      document.body.appendChild(palco); document.body.appendChild(veu);
      try {
        var pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        for (var k = 0; k < paginas.length; k++) {
          palco.innerHTML = ''; palco.appendChild(paginas[k]);
          var cv = await window.html2canvas(paginas[k], { scale: 1.6, useCORS: true, backgroundColor: '#FFFDF9', width: L, height: A, windowWidth: L, windowHeight: A, scrollX: 0, scrollY: 0 });
          if (k > 0) pdf.addPage();
          pdf.addImage(cv.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, 297, 210);
        }
        baixarBase64(pdf.output('datauristring').split(',')[1], 'Cadastro_Completo_Componentes_Luar2027.pdf', 'application/pdf');
      } finally { palco.remove(); veu.remove(); }
    });
  };
})();
