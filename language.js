'use strict';

function tr(ru, en) {
  return document.documentElement.lang === 'en' ? en : ru;
}

const gameLanguage = (() => {
  const key = 'atisha-language';
  const refreshers = [];
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const automatic = /^ru(?:-|$)/i.test(navigator.language) ? 'ru' : 'en';
  document.documentElement.lang = ['ru', 'en'].includes(saved) ? saved : automatic;

  function bind(refresh) {
    refreshers.push(refresh);
    refresh();
  }

  const menu = document.querySelector('#opening .language-switch');
  if (menu) document.getElementById('card').append(menu.cloneNode(true));
  for (const attr of ['text', 'alt', 'title', 'aria-label']) {
    const source = attr === 'text' ? 'data-en' : 'data-en-' + attr;
    for (const node of document.querySelectorAll('[' + source + ']')) {
      const ru = attr === 'text' ? node.textContent : node.getAttribute(attr);
      const en = node.getAttribute(source);
      bind(() => {
        if (attr === 'text') node.textContent = tr(ru, en);
        else node.setAttribute(attr, tr(ru, en));
      });
    }
  }
  for (const button of document.querySelectorAll('[data-language]')) {
    const lang = button.dataset.language;
    bind(() => button.setAttribute('aria-pressed', String(lang === document.documentElement.lang)));
    button.addEventListener('keydown', event => {
      if (event.code === 'Space') event.stopPropagation();
    });
    button.onclick = () => {
      try { localStorage.setItem(key, lang); } catch {}
      if (document.documentElement.lang === lang) return;
      document.documentElement.lang = lang;
      for (const refresh of refreshers) refresh();
    };
  }
  return { bind };
})();
