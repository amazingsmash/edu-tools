(() => {
  const preferenceKey = 'edu-tools-language';
  const supported = value => value === 'es' || value === 'en';
  const urlLanguage = new URLSearchParams(location.search).get('lang');
  const changes = new EventTarget();
  const originalText = new WeakMap();
  const localizedAttributes = ['aria-label', 'title', 'placeholder', 'alt', 'data-tip'];
  let savedLanguage;
  try { savedLanguage = localStorage.getItem(preferenceKey); } catch { /* Storage is optional. */ }
  let language = [urlLanguage, savedLanguage, document.documentElement.lang].find(supported) || 'en';
  document.documentElement.lang = language;

  function t(english, spanish) {
    return language === 'es' ? spanish : english;
  }

  function localize(root = document) {
    root.querySelectorAll('[data-es]').forEach(element => {
      if (!originalText.has(element)) originalText.set(element, element.textContent);
      element.textContent = t(originalText.get(element), element.getAttribute('data-es'));
    });
    for (const attribute of localizedAttributes) {
      root.querySelectorAll(`[data-es-${attribute}]`).forEach(element => {
        const englishKey = `data-en-${attribute}`;
        if (!element.hasAttribute(englishKey)) element.setAttribute(englishKey, element.getAttribute(attribute) || '');
        element.setAttribute(attribute, t(element.getAttribute(englishKey), element.getAttribute(`data-es-${attribute}`)));
      });
    }
    if (location.protocol === 'file:' || supported(urlLanguage)) {
      root.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) return;
        const target = new URL(link.href);
        const sameOrigin = target.origin === location.origin || (location.protocol === 'file:' && target.protocol === 'file:');
        if (!sameOrigin || !target.pathname.endsWith('.html')) return;
        target.searchParams.set('lang', language);
        link.href = target.href;
      });
    }
  }

  function renderLanguage() {
    localize();
    const toggle = document.querySelector('.edu-language');
    const destination = t('es', 'en');
    toggle.lang = destination;
    toggle.textContent = destination.toUpperCase();
    const label = t('Cambiar a español', 'Switch to English');
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    changes.dispatchEvent(new Event('change'));
  }

  function init() {
    const header = document.querySelector('.edu-header');
    const nav = header.querySelector('.edu-nav');
    header.insertAdjacentHTML('afterbegin', `
      <a class="edu-brand" href="index.html" aria-label="Edu Tools home" data-es-aria-label="Inicio de Edu Tools">
        <img src="assets/ulpgc-logo.svg" width="42" height="43" alt="">
        <span><strong>ULPGC</strong><small>Edu Tools</small></span>
      </a>`);
    const actions = document.createElement('div');
    actions.className = 'edu-header-actions';
    if (nav) actions.append(nav);
    actions.insertAdjacentHTML('beforeend', '<button class="edu-language" type="button"></button>');
    header.append(actions);
    document.querySelector('.edu-footer').innerHTML = `
      <img src="assets/ulpgc-logo.svg" width="32" height="33" alt="">
      <div>
        <strong>Prof. Dr. José Miguel Santana Núñez</strong>
        <span data-es="Departamento de Informática y Sistemas · Universidad de Las Palmas de Gran Canaria">Department of Computer Science and Systems · Universidad de Las Palmas de Gran Canaria</span>
      </div>`;
    actions.querySelector('button').addEventListener('click', () => {
      language = t('es', 'en');
      document.documentElement.lang = language;
      try { localStorage.setItem(preferenceKey, language); } catch { /* Storage is optional. */ }
      renderLanguage();
    });
    renderLanguage();
  }

  window.EduTools = {
    t, localize,
    locale: () => t('en-GB', 'es-ES'),
    onLanguageChange: callback => changes.addEventListener('change', () => callback(language))
  };
  document.addEventListener('DOMContentLoaded', init);
})();
