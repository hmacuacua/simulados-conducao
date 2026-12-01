// Funções partilhadas por todas as páginas.

// Cria elementos HTML de forma segura (sem innerHTML).
function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}

// Ícone HTML a partir de texto SVG fixo (nunca de dados do utilizador).
function icon(svg) {
  const s = document.createElement('span');
  s.className = 'icone';
  s.innerHTML = svg;
  return s;
}

const SINAL_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#0a4d9c" stroke="#fff" stroke-width="4"/><path d="M29.2 25.6A9 9 0 1 0 29.2 38.4" fill="none" stroke="#fff" stroke-width="5.2" stroke-linecap="round"/><path d="M50.2 25.6A9 9 0 1 0 50.2 38.4" fill="none" stroke="#f2b705" stroke-width="5.2" stroke-linecap="round"/></svg>';

// Topo e rodapé iguais em todas as páginas.
(function montarEstrutura() {
  const path = location.pathname;
  const ativo = (href) => (href === '/' ? path === '/' || path.endsWith('index.html') : path.endsWith(href)) ? 'ativo' : '';

  const topo = h('header', { class: 'topo' },
    h('div', { class: 'wrap' },
      h('a', { class: 'marca', href: '/' }, icon(SINAL_SVG), h('span', {}, SITE_NAME)),
      h('nav', { class: 'menu', 'aria-label': 'Principal' },
        h('a', { href: '/', class: ativo('/') }, 'Início'),
        h('a', { href: '/testes.html', class: ativo('/testes.html') }, 'Testes'))));

  const rodape = h('footer', { class: 'rodape' },
    h('div', { class: 'faixa-estrada' }),
    h('div', { class: 'wrap rodape-grid' },
      h('div', {},
        h('strong', { class: 'rodape-nome' }, SITE_NAME),
        h('p', {}, 'Prepara-te para o exame de condução com perguntas baseadas no material de estudo da INATTER.')),
      h('div', {},
        h('strong', {}, 'Navegar'),
        h('a', { href: '/' }, 'Início'),
        h('a', { href: '/testes.html' }, 'Todos os testes'))),
    h('div', { class: 'wrap copy' }, `© ${new Date().getFullYear()} ${SITE_NAME}. Plataforma independente de estudo, sem ligação oficial à INATTER.`));

  document.body.prepend(topo);
  document.body.append(rodape);
  if (!document.body.dataset.titulo) document.title = SITE_NAME;
  else document.title = `${document.body.dataset.titulo} · ${SITE_NAME}`;
})();
