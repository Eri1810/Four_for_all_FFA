globalThis.CreditPathRouter = (() => {
  const aliases = new Map([
    ['#/home', '#/'], ['#/loans', '#/loans-and-other-aid'],
    ['#/ap-credit-checker', '#/transfer-credits/ap-credit-checker'],
  ]);

  function resolve(hash, routes, fallback) {
    const canonical = aliases.get(hash) ?? hash;
    const view = routes.get(canonical) ?? fallback;
    return { view, canonical: routes.has(canonical) ? canonical : [...routes].find(([, tab]) => tab === view)?.[0] };
  }

  function create(window, routes, fallback, show) {
    const { history, location } = window;
    const byView = new Map([...routes].map(([hash, view]) => [view, hash]));
    let renderedHash, scrollTimer;

    function sync(initial = false) {
      if (!initial && location.hash && !location.hash.startsWith('#/')) return;
      const { view, canonical } = resolve(location.hash, routes, fallback);
      if (canonical && canonical !== location.hash) {
        try { history.replaceState(null, '', canonical); } catch { /* Restricted file history. */ }
      }
      const marker = location.hash;
      if (marker === renderedHash) return;
      renderedHash = marker;
      if (!initial) {
        const restored = history.state?.creditPathScroll;
        show(view, Number.isFinite(restored) ? Math.max(0, restored) : 0);
      }
      return view;
    }

    function open(view) {
      const hash = byView.get(view);
      if (!hash) return false;
      if (location.hash !== hash) {
        try {
          history.replaceState({ creditPathScroll: window.scrollY }, '');
          history.pushState(null, '', hash);
        } catch {
          location.hash = hash;
        }
      }
      renderedHash = location.hash;
      show(view, 0);
      return true;
    }

    function start() {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.addEventListener('scroll', () => {
        const hash = location.hash;
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          if (hash !== location.hash || hash !== renderedHash || history.state?.creditPathScroll === window.scrollY) return;
          try { history.replaceState({ creditPathScroll: window.scrollY }, ''); }
          catch { /* Restricted file history. */ }
        }, 300);
      }, { passive: true });
      window.addEventListener('popstate', () => sync());
      window.addEventListener('hashchange', () => sync());
      return sync(true);
    }

    return { open, start };
  }

  return { resolve, create };
})();
