(function () {
  var stored;
  try { stored = localStorage.getItem('lang'); } catch (_) {}
  var languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  var lang = stored === 'zh' || stored === 'zh-Hant' ? 'zh' : stored === 'en' ? 'en' : languages.some(function (s) { return /^zh(?:-|$)/i.test(s); }) ? 'zh' : 'en';
  window.uiText = function (zh, en) { return lang === 'zh' ? zh : en; };
  function apply() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    document.querySelectorAll('[data-zh][data-en]').forEach(function (el) { el.textContent = el.getAttribute('data-' + lang); });
    document.querySelectorAll('[data-zh-label][data-en-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-' + lang + '-label')); });
    document.querySelectorAll('[data-zh-alt][data-en-alt]').forEach(function (el) { el.alt = el.getAttribute('data-' + lang + '-alt'); });
    var title = document.querySelector('title[data-zh]');
    if (title) document.title = title.getAttribute('data-' + lang);
    var button = document.getElementById('language-toggle');
    if (button) button.setAttribute('aria-label', window.uiText('切換至英文介面', 'Switch to Chinese'));
    document.dispatchEvent(new Event('languagechange'));
  }
  function init() {
    var button = document.createElement('button');
    button.id = 'language-toggle'; button.type = 'button'; button.className = 'language-toggle';
    button.textContent = '中 / EN';
    button.addEventListener('click', function () { lang = lang === 'zh' ? 'en' : 'zh'; try { localStorage.setItem('lang', lang); } catch (_) {} apply(); });
    if (!new URLSearchParams(location.search).has('render')) document.body.insertBefore(button, document.body.firstChild);
    apply();
  }
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
