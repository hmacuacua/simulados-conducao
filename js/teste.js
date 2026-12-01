// Página "teste.html": fazer o teste e ver o resultado.
(async function () {
  const root = document.getElementById('app');
  const testId = Number(new URLSearchParams(location.search).get('id'));
  let questions = [];
  let current = 0;
  const answers = {}; // { idDaPergunta: indiceEscolhido }

  try {
    const r = await fetch(`/api/test?id=${testId}`);
    const data = await r.json();
    if (!r.ok) return showError(data.error || 'Erro ao abrir o teste.');
    questions = data.questions;
    renderQuestion();
  } catch (e) {
    showError('Não foi possível carregar o teste. Verifica a ligação e tenta novamente.');
  }

  function showError(msg) {
    root.replaceChildren(
      h('div', { class: 'erro-caixa' }, msg),
      h('p', {}, h('a', { href: 'testes.html' }, 'Voltar à lista de testes')));
  }

  function renderQuestion() {
    const q = questions[current];
    const total = questions.length;
    const answered = Object.keys(answers).length;
    const isLast = current === total - 1;

    root.replaceChildren(
      h('div', { class: 'cabeca-teste' },
        h('span', { class: 'etiqueta' }, `Teste ${testId}`),
        h('span', { class: 'resp' }, `${answered} de ${total} respondidas`)),
      h('div', { class: 'barra' }, h('i', { style: `width:${(answered / total) * 100}%` })),
      h('div', { class: 'numeros' }, questions.map((qq, i) =>
        h('button', {
          class: (i === current ? 'atual ' : '') + (answers[qq.id] !== undefined ? 'respondida' : ''),
          'aria-label': `Ir para a pergunta ${i + 1}`,
          onclick: () => { current = i; renderQuestion(); },
        }, String(i + 1)))),
      h('div', { class: 'pergunta' },
        h('p', { class: 'contador' }, `Pergunta ${current + 1} de ${total}`),
        q.image ? h('div', { class: 'moldura' }, h('img', { src: q.image, alt: 'Imagem da pergunta', onerror: (e) => e.target.parentElement.remove() })) : null,
        h('h2', {}, q.question),
        h('div', { class: 'opcoes' }, q.options.map((text, i) =>
          h('button', {
            class: 'opcao' + (answers[q.id] === i ? ' escolhida' : ''),
            onclick: () => { answers[q.id] = i; renderQuestion(); },
          }, h('span', { class: 'letra' }, 'ABCDEFGH'[i]), h('span', {}, text))))),
      h('div', { class: 'navegacao' },
        h('button', { class: 'btn btn-sec', disabled: current === 0 ? 'disabled' : null, onclick: () => { current--; renderQuestion(); } }, 'Anterior'),
        isLast
          ? h('button', { class: 'btn btn-amarelo', onclick: finish }, 'Terminar teste')
          : h('button', { class: 'btn', onclick: () => { current++; renderQuestion(); } }, 'Próxima')));
    window.scrollTo(0, 0);
  }

  async function finish() {
    const missing = questions.length - Object.keys(answers).length;
    if (missing > 0 && !confirm(`Ainda tens ${missing} pergunta(s) sem resposta. Terminar mesmo assim?`)) return;
    root.replaceChildren(h('p', {}, 'A corrigir o teste...'));
    try {
      const r = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testId, answers }),
      });
      const result = await r.json();
      if (!r.ok) return showError(result.error || 'Erro ao corrigir o teste.');
      renderResult(result);
    } catch (e) {
      showError('Não foi possível corrigir o teste. Tenta novamente.');
    }
  }

  function anel(percent, passed) {
    const C = 2 * Math.PI * 54;
    const dash = (Math.max(0, Math.min(100, percent)) / 100) * C;
    const box = document.createElement('div');
    box.className = 'anel ' + (passed ? 'ok' : 'mau');
    box.innerHTML = `<svg viewBox="0 0 128 128" role="img" aria-label="${percent}%"><circle cx="64" cy="64" r="54" class="fundo"/><circle cx="64" cy="64" r="54" class="valor" stroke-dasharray="${dash} ${C}" transform="rotate(-90 64 64)"/><text x="64" y="73" text-anchor="middle">${percent}%</text></svg>`;
    return box;
  }

  function renderResult(r) {
    const reviewBox = h('div', {});
    root.replaceChildren(
      h('p', { class: 'etiqueta' }, `Teste ${testId}`),
      h('h1', { class: 'titulo-resultado' }, 'Resultado do teste'),
      h('div', { class: 'resultado-topo' },
        anel(r.percent, r.passed),
        h('div', {},
          h('div', { class: 'veredito ' + (r.passed ? 'ok' : 'mau') }, r.passed ? 'Aprovado' : 'Reprovado'),
          h('p', {}, `${r.correct} de ${r.total} respostas certas. São precisas 17 ou mais para passar.`))),
      h('div', { class: 'resumo' },
        h('div', {}, h('b', {}, String(r.correct)), h('span', {}, 'respostas certas')),
        h('div', {}, h('b', {}, String(r.wrong)), h('span', {}, 'respostas erradas')),
        h('div', {}, h('b', {}, `${r.percent}%`), h('span', {}, 'aproveitamento'))),
      h('div', { class: 'acoes-resultado' },
        h('button', { class: 'btn', onclick: () => showReview(r, reviewBox) }, 'Rever respostas'),
        h('a', { class: 'btn btn-sec', href: `teste.html?id=${testId}` }, 'Repetir teste'),
        h('a', { class: 'btn btn-sec', href: 'testes.html' }, 'Outros testes')),
      reviewBox);
    window.scrollTo(0, 0);
  }

  function showReview(r, box) {
    box.replaceChildren(h('h2', { class: 'titulo-revisao' }, 'Revisão das respostas'), ...r.review.map((q, i) =>
      h('div', { class: 'revisao-item ' + (q.isCorrect ? 'certa' : 'errada') },
        h('strong', {}, `${i + 1}. ${q.question}`),
        q.image ? h('img', { src: q.image, alt: '', onerror: (e) => e.target.remove() }) : null,
        h('p', {}, 'A tua resposta: ', q.chosen === null ? 'sem resposta' : q.options[q.chosen]),
        q.isCorrect
          ? h('p', { class: 'tag-certa' }, 'Certa')
          : [h('p', { class: 'tag-errada' }, 'Errada'), h('p', {}, 'Resposta correta: ', q.options[q.correctIndex])])));
    box.scrollIntoView({ behavior: 'smooth' });
  }
})();
