// Página "testes.html": mostra a lista de testes vinda do servidor.
(async function () {
  const box = document.getElementById('lista');
  try {
    const r = await fetch('/api/tests');
    const { tests } = await r.json();
    box.replaceChildren(...tests.map(card));
  } catch (e) {
    box.replaceChildren(h('div', { class: 'erro-caixa' }, 'Não foi possível carregar os testes. Tenta novamente.'));
  }

  function card(t) {
    if (!t.locked) {
      return h('div', { class: 'teste livre' },
        h('h3', {}, `Teste ${t.id}`),
        h('div', { class: 'meta' }, `${t.questions} perguntas`),
        h('div', { class: 'estado' }, 'Gratuito'),
        h('a', { class: 'btn', href: `teste.html?id=${t.id}` }, 'Começar'));
    }
    return h('div', { class: 'teste bloqueado' },
      h('h3', {}, `Teste ${t.id}`),
      h('div', { class: 'meta' }, `${t.questions} perguntas`),
      h('div', { class: 'estado' }, `🔒 Bloqueado · ${t.price} MT`),
      h('button', { class: 'btn btn-amarelo', onclick: () => alert('O pagamento ainda não está ativo. Será ligado numa fase seguinte.') }, `Desbloquear por ${t.price} MT`));
  }
})();
