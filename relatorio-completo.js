// Relatórios do painel — todos com o mesmo visual horizontal da temporada
(function () {
  var L = 1123, A = 794;                       // página A4 horizontal em pixels (96 dpi)
  var MESES = ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06'];
  var ROT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
  var NOMES_MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var DIAS_SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var dataBR = function (iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; };
  var cpfBR = function (v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : (d || '—'); };
  var cepBR = function (v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : (d || ''); };
  var moeda = function (n) { return 'R$ ' + Number(n || 0).toFixed(2).replace('.', ','); };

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
    '.rc-cards{display:flex;gap:10px;margin:0 24px 8px}' +
    '.rc-card{flex:1;background:#fff;border:2px solid #F5C419;border-radius:10px;padding:4px 8px;text-align:center}' +
    '.rc-card b{display:block;font-family:Anton,"Arial Narrow",Arial,sans-serif;font-weight:400;font-size:20px;line-height:1.2;color:#1B3B96}' +
    '.rc-card span{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#57534E}' +
    '.rc-tab{width:' + (L - 48) + 'px;margin:0 24px;border-collapse:collapse;table-layout:fixed}' +
    '.rc-tab th{background:#1B3B96;color:#F5C419;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;padding:6px 5px;text-align:left;border:1px solid #1B3B96}' +
    '.rc-tab td{font-size:11px;line-height:1.2;padding:5px 5px;border:1px solid #E5D5B7;vertical-align:middle;word-wrap:break-word}' +
    '.rc-tab th.c,.rc-tab td.c{text-align:center}' +
    '.rc-tab tr.par td{background:#F7EFE1}' +
    '.rc-n{text-align:center;font-weight:800;color:#1B3B96}' +
    '.rc-nome b{display:block;font-size:12px;color:#1B3B96}.rc-nome i{font-style:normal;font-weight:800;color:#D9381E}.rc-nome small{display:block;color:#57534E;font-size:10px}' +
    '.rc-sub{display:block;color:#57534E;font-size:10px}' +
    '.rc-pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:10px;font-weight:800;border:1.5px solid}' +
    '.rc-pill.ok{background:#DCFCE7;color:#15803D;border-color:#86EFAC}.rc-pill.al{background:#FEF3C7;color:#B45309;border-color:#FCD34D}.rc-pill.er{background:#FEE2E2;color:#B91C1C;border-color:#FCA5A5}.rc-pill.cz{background:#E7E5E4;color:#57534E;border-color:#D6D3D1}' +
    '.rc-v{font-weight:800;font-size:13px}' +
    '.rc-m{display:flex;gap:2px;align-items:center}.rc-m span{flex:1;height:18px;line-height:18px;text-align:center;font-size:10px;font-weight:800;border-radius:3px}' +
    '.rc-m .ok{background:#15803D;color:#fff}.rc-m .no{background:#E7E5E4;color:#A8A29E}.rc-m .tot{flex:none;width:30px;background:#1B3B96;color:#F5C419}' +
    '.rc-th-m{display:flex;gap:2px;letter-spacing:0}.rc-th-m span{flex:1;min-width:0;text-align:center;font-size:9px;font-weight:700;text-transform:none}.rc-th-m .tot{flex:none;width:30px}' +
    '.rc-tab tr.rc-espaco td{height:16px;padding:0;border:0;background:transparent}' +
    '.rc-tab tr.rc-grupo td{background:#F5C419;color:#1B3B96;font-weight:800;font-size:12px;letter-spacing:.8px;text-transform:uppercase;padding:4px 8px;border:1px solid #F5C419;text-align:left}' +
    '.rc-grande td{font-size:13px;padding:8px 8px}.rc-grande .rc-nome b{font-size:14px}' +
    '.rc-rodape{position:absolute;left:24px;right:24px;bottom:8px;display:flex;justify-content:space-between;align-items:center;border-top:2px solid #F5C419;padding-top:5px;font-size:11px;font-weight:800;color:#1B3B96}' +
    '.rc-rodape span:last-child{color:#57534E;font-weight:700}';

  function garantirEstilos() {
    if ($('rcEstilos')) return;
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

  // ---------- filtros comuns ----------
  function filtros() { return { papel: $('relPapel').value, status: $('relStatus').value, zona: $('relZona').value }; }
  function tagsFiltros(f) {
    return ['Função: ' + (f.papel === 'TODOS' ? 'todas' : f.papel), 'Status: ' + (f.status === 'TODOS' ? 'todos' : f.status), 'Zona: ' + (f.zona === 'TODAS' ? 'todas' : f.zona)];
  }
  // Produção, coordenação, diretoria e presidência só entram no cadastro completo
  function ehEquipeApoio(papel) {
    var p = String(papel || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    return ['producao', 'coordenacao', 'diretoria', 'presidente', 'presidencia', 'staff'].indexOf(p) >= 0;
  }
  function componentesFiltrados(incluirEquipe) {
    var f = filtros();
    return STATE.componentes.filter(function (c) {
      if (!incluirEquipe && f.papel === 'TODOS' && ehEquipeApoio(c.Papel)) return false;
      return (f.papel === 'TODOS' || c.Papel === f.papel) && (f.status === 'TODOS' || c.Status === f.status) && (f.zona === 'TODAS' || c.Zona === f.zona);
    });
  }
  var porNome = function (a, b) { return String(a.NomeCompleto).localeCompare(String(b.NomeCompleto), 'pt-BR'); };
  // Ordem das funções: a mesma da lista de filtro; dentro de cada função, nomes em ordem alfabética
  function ordenarPorFuncao(lista, papelDe, nomeDe) {
    var ordem = [];
    Array.prototype.forEach.call($('relPapel').options, function (o) { if (o.value && o.value !== 'TODOS') ordem.push(o.value); });
    var rank = function (x) { var k = ordem.indexOf(papelDe(x)); return k < 0 ? 999 : k; };
    return lista.slice().sort(function (a, b) {
      return rank(a) - rank(b) || String(papelDe(a)).localeCompare(String(papelDe(b)), 'pt-BR') || String(nomeDe(a)).localeCompare(String(nomeDe(b)), 'pt-BR');
    });
  }
  // Insere uma faixa de título antes de cada função e monta as linhas (i = contagem de cada função, começando em 0)
  function agrupar(ordenada, papelDe, montar) {
    var qtd = {}, out = [], atual = null, i = 0;
    ordenada.forEach(function (x) { var p = papelDe(x) || 'Sem função'; qtd[p] = (qtd[p] || 0) + 1; });
    ordenada.forEach(function (x) {
      var p = papelDe(x) || 'Sem função';
      if (p !== atual) { out.push({ grupo: p, qtd: qtd[p] }); atual = p; i = 0; }
      out.push(montar(x, i++));
    });
    return out;
  }
  var papelC = function (c) { return c.Papel; }, nomeC = function (c) { return c.NomeCompleto; };
  var papelL = function (l) { return l.papel; }, nomeL = function (l) { return l.nome; };
  var pillStatus = function (s) { return '<span class="rc-pill ' + ({ Ativo: 'ok', Pago: 'ok', Alerta: 'al', Pendente: 'al', Bloqueado: 'er' }[s] || 'cz') + '">' + esc(s) + '</span>'; };

  // ---------- 1) Cadastro completo ----------
  function cfgCadastro() {
    var lista = componentesFiltrados(true);
    if (!lista.length) throw new Error('Nenhum componente com os filtros escolhidos.');
    var pagas = {};
    (STATE.mensalidades || []).forEach(function (m) {
      if (String(m.StatusPagamento) === 'Pago') (pagas[String(m.ID_Componente)] = pagas[String(m.ID_Componente)] || {})[String(m.MesReferencia).slice(0, 7)] = true;
    });
    var f = filtros();
    return {
      titulo: 'Relatório Completo de Componentes',
      tags: [lista.length + ' componente(s)'].concat(tagsFiltros(f)),
      colunas: [
        { t: 'Nº', w: 30, c: 1 }, { t: 'Componente', w: 205 }, { t: 'Nascimento', w: 88 }, { t: 'CPF', w: 100 }, { t: 'Contato', w: 104 },
        { t: 'Endereço / CEP', w: 190 }, { t: 'Bairro / Zona', w: 118 },
        { h: '<div class="rc-th-m">' + ROT.map(function (r) { return '<span>' + r + '</span>'; }).join('') + '<span class="tot">Qtd</span></div>' }
      ],
      linhas: agrupar(ordenarPorFuncao(lista, papelC, nomeC), papelC, function (c, i) {
        var p = pagas[String(c.ID)] || {}, n = MESES.filter(function (m) { return p[m]; }).length;
        var cep = cepBR(c.CEP);
        return [
          '<span class="rc-n">' + (i + 1) + '</span>',
          '<div class="rc-nome"><b>' + esc(c.NomeCompleto) + '</b>' + (c.Apelido ? '<i>“' + esc(c.Apelido) + '”</i>' : '') + '<small>' + esc(c.Papel || '') + ' • ' + esc(c.Status || '') + '</small></div>',
          dataBR(c.DataNascimento) + '<span class="rc-sub">' + (c.Idade !== '' && c.Idade != null ? esc(c.Idade) + ' anos' : '') + '</span>',
          cpfBR(c.CPF),
          esc(c.Telefone || '—'),
          (c.Endereco ? esc(c.Endereco) : '—') + (cep ? '<span class="rc-sub">CEP ' + cep + '</span>' : ''),
          '<b>' + esc(c.Bairro || '—') + '</b><span class="rc-sub">' + esc(c.Zona || '') + '</span>',
          '<div class="rc-m">' + MESES.map(function (m) { return '<span class="' + (p[m] ? 'ok' : 'no') + '">' + (p[m] ? '✓' : '·') + '</span>'; }).join('') + '<span class="tot">' + n + '/6</span></div>'
        ];
      })
    };
  }

  // ---------- 2) Aniversariantes do mês ----------
  function cfgAniversariantes() {
    var mes = $('relMesAniversario').value, ano = new Date().getFullYear(), nomeMes = NOMES_MES[Number(mes) - 1];
    var lista = componentesFiltrados().filter(function (c) {
      var d = String(c.DataNascimento || '').slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(d) && d.slice(5, 7) === mes;
    });
    if (!lista.length) throw new Error('Nenhum aniversariante em ' + nomeMes + ' com os filtros escolhidos.');
    return {
      titulo: '🎂 Aniversariantes de ' + nomeMes, grande: true,
      tags: [lista.length + ' aniversariante(s)', 'Dias da semana de ' + ano].concat(tagsFiltros(filtros())),
      colunas: [{ t: 'Data', w: 110, c: 1 }, { t: 'Dia da semana', w: 200 }, { t: 'Componente' }, { t: 'Função', w: 190 }],
      linhas: agrupar(ordenarPorFuncao(lista, papelC, nomeC), papelC, function (c) {
        var d = String(c.DataNascimento).slice(0, 10), dia = d.slice(8, 10);
        return [
          '<span class="rc-v" style="color:#1B3B96">' + dia + '/' + mes + '</span>',
          DIAS_SEMANA[new Date(ano, Number(mes) - 1, Number(dia)).getDay()],
          '<div class="rc-nome"><b>' + esc(c.NomeCompleto) + '</b>' + (c.Apelido ? '<i>“' + esc(c.Apelido) + '”</i>' : '') + '</div>',
          esc(c.Papel || '—')
        ];
      })
    };
  }

  // ---------- 3) Frequência e/ou mensalidades (dados vêm da planilha) ----------
  async function cfgFrequencia(tipo) {
    var f = filtros();
    var res = await apiPost('gerarPdfRelatorioFrequencia', {
      dataInicial: $('relDataInicial').value, dataFinal: $('relDataFinal').value, tipoRelatorio: tipo,
      mesMensalidade: $('relMesMensalidade').value, statusMensalidade: $('relStatusMensalidade').value,
      papel: f.papel, status: f.status, zona: f.zona, excluirEquipe: f.papel === 'TODOS', somenteDados: true
    });
    if (!res || !res.ok) throw new Error((res && res.error) || 'Não foi possível carregar os dados do relatório.');
    var comFreq = tipo !== 'MENSALIDADES', comMens = tipo !== 'FREQUENCIA', r = res.resumo;
    var cols = [{ t: 'Nº', w: 36, c: 1 }, { t: 'Componente' }, { t: 'Função', w: 130 }];
    if (comFreq) cols.push({ t: 'Presenças', w: 90, c: 1 }, { t: 'F. Justif.', w: 90, c: 1 }, { t: 'F. Injust.', w: 90, c: 1 });
    if (comMens) cols.push({ t: 'Mensalidade (' + res.mesRotulo + ')', w: 190, c: 1 });
    cols.push({ t: 'Status', w: 100, c: 1 });
    var cards = [{ v: r.componentes, r: 'Componentes' }];
    if (comFreq) cards.push({ v: r.presencas, r: 'Presenças' }, { v: r.faltasJust, r: 'Faltas justificadas' }, { v: r.faltasInjust, r: 'Faltas injustificadas' });
    if (comMens) cards.push({ v: r.pagos, r: 'Mensalidades pagas' }, { v: r.pendentes, r: 'Pendentes' }, { v: moeda(r.arrecadado), r: 'Arrecadado' });
    return {
      titulo: tipo === 'FREQUENCIA' ? 'Relatório de Frequência' : tipo === 'MENSALIDADES' ? 'Relatório de Mensalidades' : 'Frequência e Mensalidades',
      tags: res.tags, cards: cards, colunas: cols,
      linhas: agrupar(ordenarPorFuncao(res.linhas, papelL, nomeL), papelL, function (l, i) {
        var cel = [
          '<span class="rc-n">' + (i + 1) + '</span>',
          '<div class="rc-nome"><b>' + esc(l.nome) + '</b>' + (l.apelido ? '<i>“' + esc(l.apelido) + '”</i>' : '') + '</div>',
          esc(l.papel || '—')
        ];
        if (comFreq) cel.push('<span class="rc-v" style="color:#15803D">' + l.p + '</span>', '<span class="rc-v" style="color:#B45309">' + l.fj + '</span>',
          '<span class="rc-v" style="color:#B91C1C">' + l.fi + '</span>' + (l.fi >= 3 ? ' ⚠' : ''));
        if (comMens) cel.push('<span class="rc-pill ' + (l.mensStatus === 'Pago' ? 'ok' : 'al') + '">' + esc(l.mens) + '</span>');
        cel.push(pillStatus(l.status));
        return cel;
      })
    };
  }

  // ---------- páginas ----------
  function criarPagina(primeira, cfg) {
    var p = document.createElement('div'); p.className = 'rc-pagina' + (cfg.grande ? ' rc-grande' : '');
    var data = new Date().toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', dateStyle: 'short', timeStyle: 'short' });
    var cores = ['#D9381E', '#F5C419', '#1B3B96', '#E6009E'], faixa = '';
    for (var q = 0; q < Math.ceil(L / 24); q++) faixa += '<i style="background:' + cores[q % 4] + '"></i>';
    var cards = primeira && cfg.cards ? '<div class="rc-cards">' + cfg.cards.map(function (c) { return '<div class="rc-card"><b>' + esc(c.v) + '</b><span>' + esc(c.r) + '</span></div>'; }).join('') + '</div>' : '';
    var thead = '<thead><tr>' + cfg.colunas.map(function (c) {
      return '<th class="' + (c.c ? 'c' : '') + '"' + (c.w ? ' style="width:' + c.w + 'px"' : '') + '>' + (c.h || esc(c.t)) + '</th>';
    }).join('') + '</tr></thead>';
    p.innerHTML = '<div class="rc-bunting">' + faixa + '</div>' +
      '<div class="rc-topo' + (primeira ? '' : ' menor') + '"><img src="./logo-login.png" alt="">' +
        '<div class="rc-titulo"><h1>' + esc(cfg.titulo) + '<span class="rc-fita">Temporada 2027</span></h1>' +
        (primeira ? '<div class="rc-tags">' + esc(cfg.tags.join(' • ') + ' • Emitido em ' + data) + '</div>' : '') + '</div></div>' +
      cards + '<table class="rc-tab">' + thead + '<tbody></tbody></table>' +
      '<div class="rc-rodape"><span>Cultura viva no coração de quem ama o São João • Luar do São João 2027</span><span class="rc-pg"></span></div>';
    return p;
  }

  function grupoHtml(g, n) {
    return '<tr class="rc-grupo"><td colspan="' + n + '">' + esc(g.grupo) + (g.qtd != null ? ' • ' + g.qtd + ' componente(s)' : '') + '</td></tr>';
  }

  function linhaHtml(cel, i, cols) {
    return '<tr class="' + (i % 2 ? 'par' : '') + '">' + cel.map(function (h, k) { return '<td class="' + (cols[k].c ? 'c' : '') + '">' + h + '</td>'; }).join('') + '</tr>';
  }

  // cada linha vai para a página atual até acabar o espaço
  function montarPaginas(cfg) {
    var medida = document.createElement('div');
    medida.style.cssText = 'position:absolute;left:-99999px;top:0';
    document.body.appendChild(medida);
    var paginas = [], atual = null, tbody = null, dadoIdx = 0, pendente = null, grupoAtual = '';
    function nova() { atual = criarPagina(paginas.length === 0, cfg); medida.appendChild(atual); tbody = atual.querySelector('tbody'); paginas.push(atual); }
    nova();
    cfg.linhas.forEach(function (item) {
      if (!Array.isArray(item)) { pendente = item; grupoAtual = item.grupo; return; }
      var adicionadas = 1, espaco = false;
      if (pendente) {
        if (tbody.rows.length > 0) {      // pequeno espaço entre uma função e a outra
          tbody.insertAdjacentHTML('beforeend', '<tr class="rc-espaco"><td colspan="' + cfg.colunas.length + '"></td></tr>');
          adicionadas++; espaco = true;
        }
        tbody.insertAdjacentHTML('beforeend', grupoHtml(pendente, cfg.colunas.length));
        pendente = null; adicionadas++;
      }
      tbody.insertAdjacentHTML('beforeend', linhaHtml(item, dadoIdx++, cfg.colunas));
      var fim = atual.querySelector('.rc-tab').getBoundingClientRect().bottom - atual.getBoundingClientRect().top;
      if (fim > A - 40 && tbody.rows.length > adicionadas) {   // não coube: leva a faixa e a linha para a próxima página
        var mover = [];
        for (var k = 0; k < adicionadas; k++) mover.unshift(tbody.removeChild(tbody.rows[tbody.rows.length - 1]));
        if (espaco) mover.shift();        // no topo da página nova o espaço não é necessário
        nova();
        if (!mover[0] || !mover[0].classList.contains('rc-grupo')) tbody.insertAdjacentHTML('beforeend', grupoHtml({ grupo: grupoAtual + ' (continuação)', qtd: null }, cfg.colunas.length));
        mover.forEach(function (r) { tbody.appendChild(r); });
      }
    });
    paginas.forEach(function (p, k) { p.querySelector('.rc-pg').textContent = 'Página ' + (k + 1) + ' de ' + paginas.length; });
    paginas.forEach(function (p) { medida.removeChild(p); });
    document.body.removeChild(medida);
    return paginas;
  }

  async function preparar() {
    garantirEstilos();
    var tipo = $('relTipo').value, cfg;
    if (tipo === 'CADASTRO_COMPLETO') cfg = cfgCadastro();
    else if (tipo === 'ANIVERSARIANTES') cfg = cfgAniversariantes();
    else cfg = await cfgFrequencia(tipo);
    if (!cfg.linhas.some(function (l) { return Array.isArray(l); })) throw new Error('Nenhum registro encontrado com os filtros escolhidos.');
    if (document.fonts && document.fonts.load) {
      try { await Promise.all([document.fonts.load('400 20px Anton'), document.fonts.load('800 14px "Barlow Condensed"')]); } catch (e) {}
    }
    return { paginas: montarPaginas(cfg), arquivo: cfg.titulo.replace(/[^\wÀ-ÿ ]+/g, '').trim().replace(/\s+/g, '_') };
  }

  async function ocupado(btn, texto, fazer) {
    var rotulo = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = texto; }
    try { await fazer(); }
    catch (e) { abrirAvisoModal(e.message || 'Não foi possível gerar o relatório.', 'Relatório'); }
    finally { if (btn) { btn.disabled = false; btn.textContent = rotulo; } }
  }

  window.relatorioVisualizar = function (btn) {
    return ocupado(btn, 'Carregando...', async function () {
      var rel = await preparar(), paginas = rel.paginas;
      var t = document.createElement('div');
      t.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#E5E7EB;display:flex;flex-direction:column;font-family:inherit';
      t.innerHTML =
        '<div style="background:#1B3B96;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;display:flex;align-items:center;gap:8px">' +
          '<strong style="flex:1;font-size:1rem">Pré-visualização • ' + paginas.length + ' página(s)</strong>' +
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
      t.querySelector('.pdf').onclick = function () { relatorioPDF(t.querySelector('.pdf')); };
    });
  };

  window.relatorioPDF = function (btn) {
    return ocupado(btn, '⏳ Gerando PDF...', async function () {
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', function () { return window.html2canvas; });
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', function () { return window.jspdf; });
      var rel = await preparar(), paginas = rel.paginas;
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
        baixarBase64(pdf.output('datauristring').split(',')[1], rel.arquivo + '_Luar2027.pdf', 'application/pdf');
      } finally { palco.remove(); veu.remove(); }
    });
  };
})();
