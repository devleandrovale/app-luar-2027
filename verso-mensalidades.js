// Verso da carteirinha e aba Mensalidades — Luar do São João 2027
(function () {
  var NOMES_MES = { '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril', '05': 'Maio', '06': 'Junho' };
  var LADO = 'frente';
  var atualizando = false;

  var $ = function (id) { return document.getElementById(id); };
  var dataBR = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  };

  function preencherVerso(c) {
    c = c || {};
    $('vNome').textContent = c.NomeCompleto || '—';
    $('vNasc').textContent = dataBR(c.DataNascimento) || '—';
    $('vLocal').textContent = [c.Bairro, c.Zona].filter(Boolean).join(' / ') || '—';
    $('vTel').textContent = c.Telefone || '—';
    $('vSangue').textContent = c.TipoSanguineo || '—';
  }

  function renderMensalidades(lista) {
    var box = $('listaMensalidades'), resumo = $('mensResumo');
    if (!box) return;
    if (!lista || !lista.length) { resumo.textContent = 'Atualizando...'; box.innerHTML = ''; return; }
    var pagas = lista.filter(function (m) { return m.Status === 'Pago'; }).length;
    resumo.textContent = pagas + ' de ' + lista.length + ' mensalidades pagas';
    box.innerHTML = lista.map(function (m) {
      var mes = String(m.Mes).slice(5, 7), ano = String(m.Mes).slice(0, 4), pago = m.Status === 'Pago';
      var sub = pago ? 'Pago em ' + (dataBR(m.DataPagamento) || '—') : 'Aguardando pagamento';
      return '<div class="mens-linha"><div><strong>' + (NOMES_MES[mes] || mes) + '/' + ano + '</strong><small>' + sub + '</small></div>' +
             '<span class="mens-selo ' + (pago ? 'mens-pago' : 'mens-pendente') + '">' + (pago ? '✅ Pago' : '⏳ Pendente') + '</span></div>';
    }).join('');
  }

  function desenharTudo(res) {
    preencherVerso(res && res.componente);
    renderMensalidades(res && res.mensalidades);
  }

  // Depois de desenhar a carteirinha, preenche também o verso e as mensalidades
  var desenharOriginal = window.renderDadosComponenteNaTela;
  window.renderDadosComponenteNaTela = function (res) {
    desenharOriginal(res);
    desenharTudo(res);
  };

  // Abas: Carteirinha / Frequência / Mensalidades
  window.trocarVisao = function (v) {
    var mapa = { card: ['viewCard', 'btnViewCard'], freq: ['viewFreq', 'btnViewFreq'], mens: ['viewMens', 'btnViewMens'] };
    Object.keys(mapa).forEach(function (k) {
      $(mapa[k][0]).classList.toggle('hidden', k !== v);
      $(mapa[k][1]).className = k === v ? 'btn btn-primary' : 'btn btn-light';
    });
    if (v === 'mens') atualizar();
  };

  // Frente / verso
  function mostrarLado(lado) {
    LADO = lado;
    $('carteirinhaCapture').classList.toggle('hidden', lado !== 'frente');
    $('carteirinhaVerso').classList.toggle('hidden', lado !== 'verso');
    var el = lado === 'frente' ? $('carteirinhaCapture') : $('carteirinhaVerso');
    el.classList.remove('virando'); void el.offsetWidth; el.classList.add('virando');
    $('btnVirarCarteirinha').textContent = lado === 'frente' ? '🔄 Ver verso da carteirinha' : '🔄 Ver frente da carteirinha';
  }
  $('btnVirarCarteirinha').onclick = function () { mostrarLado(LADO === 'frente' ? 'verso' : 'frente'); };

  // Downloads: PNG do lado que está na tela; PDF com frente e verso
  function capturar(el) {
    var estavaOculto = el.classList.contains('hidden');
    if (estavaOculto) el.classList.remove('hidden');
    return html2canvas(el, { scale: 3, useCORS: true, allowTaint: true, backgroundColor: '#F7EFE1' }).then(function (cv) {
      if (estavaOculto) el.classList.add('hidden');
      return cv;
    });
  }
  window.baixarCarteirinhaPNG = function () {
    if (!DATA_COMP || typeof html2canvas === 'undefined') return;
    var el = LADO === 'frente' ? $('carteirinhaCapture') : $('carteirinhaVerso');
    capturar(el).then(function (cv) {
      var a = document.createElement('a');
      a.download = 'Carteirinha_' + DATA_COMP.componente.NomeExibicao + (LADO === 'verso' ? '_verso' : '') + '_Luar2027.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    });
  };
  window.baixarCarteirinhaPDF = function () {
    if (!DATA_COMP || typeof html2canvas === 'undefined' || !window.jspdf) return;
    capturar($('carteirinhaCapture')).then(function (frente) {
      capturar($('carteirinhaVerso')).then(function (verso) {
        var pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a6' });
        pdf.addImage(frente.toDataURL('image/png'), 'PNG', 5, 5, 95, 138);
        pdf.addPage();
        pdf.addImage(verso.toDataURL('image/png'), 'PNG', 5, 5, 95, 138);
        pdf.save('Carteirinha_' + DATA_COMP.componente.NomeExibicao + '_Luar2027.pdf');
      });
    });
  };

  // Atualização automática: a baixa feita pela coordenação aparece sem precisar reinstalar o app
  async function atualizar() {
    if (atualizando || document.hidden || !DATA_COMP) return;
    var cpf = obterCpfTravado();
    if (!cpf) return;
    atualizando = true;
    try {
      var res = await apiGet('getComponentePublicProfile', { cpf: cpf, cardBaseUrl: window.location.origin + window.location.pathname });
      if (res && res.ok) {
        DATA_COMP = res;
        desenharTudo(res);
        renderFrequenciaComponente();
        try { localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(res)); } catch (e) {}
      }
    } catch (e) { /* sem conexão: mantém o que está na tela */ }
    atualizando = false;
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) atualizar(); });
  setInterval(atualizar, 120000);
})();
