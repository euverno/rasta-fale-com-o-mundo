/* =========================================================
   Rasta — roteador e inicialização
   ========================================================= */

const App = (() => {
  let route = { screen: 'home', params: {} };
  const history = [];

  function go(screen, params = {}, opts = {}) {
    if (opts.root) {
      history.length = 0;
      route = { screen, params };
    } else {
      if (!opts.replace) history.push({ screen: route.screen, params: route.params });
      route = { screen, params };
    }
    window.scrollTo(0, 0);
    render();
  }

  function refresh() { render(); }

  function updateTabs(screen) {
    document.querySelectorAll('#tabbar .tab').forEach(tab => {
      const s = tab.dataset.screen;
      const active = s === screen || (screen === 'trilha' && s === 'home');
      tab.classList.toggle('active', active);
      if (active) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    });
  }

  function render() {
    const root = document.getElementById('screen');
    if (!root) return;

    if (!S.onboarded) {
      document.body.classList.add('no-tabs');
      document.body.classList.remove('chat-open');
      root.innerHTML = Screens.onboarding();
      return;
    }

    let screen = route.screen;
    if (screen === 'onboarding') { screen = 'home'; route = { screen: 'home', params: {} }; }

    let html;
    if (screen === 'home') html = Screens.home();
    else if (screen === 'trilha') html = Screens.trilha(route.params || {});
    else if (screen === 'chat') html = Chat.html();
    else if (screen === 'achievements') html = Screens.achievements();
    else if (screen === 'profile') html = Screens.profile();
    else { screen = 'home'; route = { screen: 'home', params: {} }; html = Screens.home(); }

    root.innerHTML = html;
    document.body.classList.toggle('no-tabs', screen === 'trilha');
    document.body.classList.toggle('chat-open', screen === 'chat');
    updateTabs(screen);
    if (screen === 'chat') Chat.scrollBottom();
  }

  registerActions({
    'tab': el => {
      const screen = el.dataset.screen;
      if (!S.onboarded) return;
      if (screen === 'chat') Chat.resetPractice();
      if (route.screen === screen) { window.scrollTo({ top: 0, behavior: 'smooth' }); if (screen === 'chat') Chat.scrollBottom(); return; }
      go(screen);
    },
    'set-lang': el => {
      const lang = el.dataset.lang;
      if (!COURSES[lang] || lang === S.profile.lang) return;
      S.profile.lang = lang;
      saveState();
      Chat.resetPractice();
      if (route.screen === 'chat') Chat.render();
      else render();
    }
  });

  function init() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') UI.closeSheet();
    });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { go, refresh, render, get route() { return route; } };
})();
