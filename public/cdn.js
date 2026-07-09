/**
 * Shared component asset URLs (GitHub Pages).
 *
 * Override before loading: window.__COMPONENTS_CDN__ = "http://localhost:9999"
 */
(function () {
  const DEFAULT_CDN = "https://bburrier-ai.github.io/components";

  function base() {
    const value = (typeof window !== "undefined" && window.__COMPONENTS_CDN__) || DEFAULT_CDN;
    return String(value).replace(/\/$/, "");
  }

  function componentUrl(path) {
    return `${base()}/${String(path).replace(/^\//, "")}`;
  }

  const api = { base, componentUrl, DEFAULT_CDN };

  if (typeof window !== "undefined") {
    window.ComponentsCDN = api;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
