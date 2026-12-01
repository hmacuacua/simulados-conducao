// Página "testes.html": lista de testes vinda do servidor.
(async function () {
  const box = document.getElementById('lista');
  const CADEADO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Z"/></svg>';

  try {
    const r = await fetch('/api/tests');
    const { tests } = await r.json();
    box.replaceChildren(...tests.map(card));
  } catch (e) {
    box.replaceChildren(h('div', { class: 'erro-caixa' }, 'Não foi possível carregar os testes. Tenta novamente.'));
  }

  function card(t) {
    const livre = !t.locked;
    return h('article', { class: 'teste ' + (livre ? 'livre' : 'bloqueado') },
      h('div', { class: 'teste-topo' },
        h('span', { class: 'num' }, String(t.id)),
        livre
          ? h('span', { class: 'chip chip-livre' }, 'Gratuito')
          : h('span', { class: 'chip chip-preco' }, icon(CADEADO), `${t.price} MT`)),
      h('h3', {}, `Teste ${t.id}`),
      h('p', { class: 'meta' }, `${t.questions} perguntas`),
      livre
        ? h('a', { class: 'btn', href: `teste.html?id=${t.id}` }, 'Começar')
        : h('button', { class: 'btn btn-sec', onclick: () => alert('O pagamento ainda não está ativo. Será ligado numa fase seguinte.') }, `Desbloquear por ${t.price} MT`));
  }
})();
