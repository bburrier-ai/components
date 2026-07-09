/**
 * Inject shared component CSS/JS from COMPONENTS_CDN.
 *
 * <script>window.__COMPONENTS_CDN__ = "https://bburrier-ai.github.io/components";</script>
 * <script src="https://bburrier-ai.github.io/components/loader.js"></script>
 */
(function () {
  const base = String(
    (typeof window !== "undefined" && window.__COMPONENTS_CDN__) ||
      "https://bburrier-ai.github.io/components"
  ).replace(/\/$/, "");

  function loadCss(href) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }

  function loadJs(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
    });
  }

  loadCss(`${base}/user-avatar-menu/user-avatar-menu.css`);
  loadCss(`${base}/filters-bar/filters-bar.css`);

  const scripts = [`${base}/user-avatar-menu/user-avatar-menu.js`];

  window.__componentsLoaderReady = scripts.reduce(
    (chain, src) => chain.then(() => loadJs(src)),
    Promise.resolve()
  );
})();
