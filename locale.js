'use strict';
const AtlasLocale = (() => {
  const key = 'badge-atlas-language';
  let language = 'fa';
  try { language = localStorage.getItem(key) === 'en' ? 'en' : 'fa'; } catch {}
  const pick = (fa, en) => language === 'fa' ? fa : en;
  function paint() {
    document.documentElement.lang = language;
    document.documentElement.dir = pick('rtl', 'ltr');
    for (const node of document.querySelectorAll('[data-fa][data-en]')) node.textContent = node.dataset[language];
    for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  document.addEventListener('click', e => {
    const selected = e.target.closest('[data-language]')?.dataset.language;
    if (!selected || selected === language) return;
    language = selected;
    try { localStorage.setItem(key, language); } catch {}
    paint();
    document.dispatchEvent(new Event('atlas-language'));
  });
  paint();
  return {pick, get language(){return language;}};
})();
