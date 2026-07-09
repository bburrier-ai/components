/**
 * User avatar menu — avatar rendering, disclosure behavior, identity,
 * multi-context switcher, mobile nav sync, sign-out.
 */
const UserAvatarMenu = (() => {
  const DEFAULT_NAV_SOURCE = ".app-nav--desktop";
  const MOBILE_NAV_TARGET = ".user-avatar-menu__nav";
  const SWITCH_ICON = `<svg aria-hidden="true" focusable="false" class="octicon octicon-arrow-switch" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
    <path d="M5.22 14.78a.75.75 0 0 0 1.06-1.06L4.56 12h8.69a.75.75 0 0 0 0-1.5H4.56l1.72-1.72a.75.75 0 0 0-1.06-1.06l-3 3a.75.75 0 0 0 0 1.06l3 3Zm5.56-6.5a.75.75 0 1 1-1.06-1.06l1.72-1.72H2.75a.75.75 0 0 1 0-1.5h8.69L9.72 2.28a.75.75 0 0 1 1.06-1.06l3 3a.75.75 0 0 1 0 1.06l-3 3Z"></path>
  </svg>`;

  const DEFAULT_AVATAR_FILL_COLORS = ["#333333", "#2865a7"];

  /* —— Avatar sketch (block pattern) —— */

  function drawAvatarSketch(canvas, options = {}) {
    const params = {
      strokeWidth: 4,
      strokeHeight: 4,
      whitespace: 0,
      fillColors: DEFAULT_AVATAR_FILL_COLORS,
      seed: 1,
      ...options,
    };

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    let state = params.seed >>> 0;

    function rand() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    }

    function pickColor() {
      const index = Math.floor(rand() * params.fillColors.length);
      return params.fillColors[index];
    }

    ctx.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x += params.strokeWidth + params.whitespace) {
      for (let y = 0; y < h; y += params.strokeHeight + params.whitespace) {
        ctx.fillStyle = pickColor();
        ctx.fillRect(x, y, params.strokeWidth, params.strokeHeight);
      }
    }
  }

  function hashSeed(text) {
    let hash = 0;
    const value = String(text || "user");
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash << 5) - hash + value.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) || 1;
  }

  function renderAvatars({
    root = document,
    username = "user",
    avatarSrc = "",
    avatarFillColors = DEFAULT_AVATAR_FILL_COLORS,
  } = {}) {
    const src = String(avatarSrc || "").trim();
    const seed = hashSeed(username);

    root.querySelectorAll("[data-avatar-root]").forEach((avatar) => {
      if (src) {
        avatar.classList.add("user-avatar--photo");
        let img = avatar.querySelector(".user-avatar__photo");
        if (!img) {
          img = document.createElement("img");
          img.className = "user-avatar__photo";
          img.alt = "";
          avatar.insertBefore(img, avatar.firstChild);
        }
        img.src = src;
        return;
      }

      avatar.classList.remove("user-avatar--photo");
      avatar.querySelector(".user-avatar__photo")?.remove();

      const canvas = avatar.querySelector(".user-avatar__sketch");
      if (!canvas) return;

      const size = avatar.classList.contains("user-avatar--lg") ? 40 : 32;
      const stroke = size <= 32 ? 4 : 5;

      canvas.width = size;
      canvas.height = size;

      drawAvatarSketch(canvas, {
        seed,
        strokeWidth: stroke,
        strokeHeight: stroke,
        whitespace: 0,
        fillColors: avatarFillColors,
      });
    });
  }

  /* —— Disclosure (<details> open/close) —— */

  function syncExpanded(root, details) {
    const id = details.id;
    if (!id) return;
    root.querySelectorAll(`[aria-controls="${id}"]`).forEach((btn) => {
      btn.setAttribute("aria-expanded", details.open ? "true" : "false");
    });
  }

  function closeAllDisclosures(root, except) {
    root.querySelectorAll("details.user-avatar-menu[open]").forEach((d) => {
      if (d !== except) {
        d.removeAttribute("open");
        syncExpanded(root, d);
      }
    });
  }

  function initDisclosure(root = document) {
    root.querySelectorAll("details.user-avatar-menu").forEach((details) => {
      if (details.dataset.userAvatarMenuBound) return;
      details.dataset.userAvatarMenuBound = "true";

      details.addEventListener("toggle", () => {
        if (details.open) closeAllDisclosures(root, details);
        syncExpanded(root, details);
      });
      syncExpanded(root, details);
    });

    root.querySelectorAll("[data-disclosure-toggle]").forEach((btn) => {
      if (btn.dataset.disclosureToggleBound) return;
      btn.dataset.disclosureToggleBound = "true";

      const id = btn.getAttribute("aria-controls");
      const details = id ? root.getElementById(id) : null;
      if (!details) return;

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = !details.open;
        if (next) closeAllDisclosures(root, details);
        details.toggleAttribute("open", next);
        syncExpanded(root, details);
      });
    });

    root
      .querySelectorAll(".user-avatar-menu__dropdown a, .user-avatar-menu__dropdown button[data-sign-out]")
      .forEach((el) => {
        if (el.dataset.disclosurePanelBound) return;
        el.dataset.disclosurePanelBound = "true";

        el.addEventListener("click", () => {
          const details = el.closest("details.user-avatar-menu");
          if (details) {
            details.removeAttribute("open");
            syncExpanded(root, details);
          }
        });
      });
  }

  if (typeof window !== "undefined" && typeof document !== "undefined" && !window.__userAvatarMenuDocBound) {
    window.__userAvatarMenuDocBound = true;

    document.addEventListener("click", (e) => {
      document.querySelectorAll("details.user-avatar-menu[open]").forEach((details) => {
        if (details.contains(e.target)) return;
        const id = details.id;
        if (id && e.target.closest(`[aria-controls="${id}"]`)) return;
        details.removeAttribute("open");
        syncExpanded(document, details);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelectorAll("details.user-avatar-menu[open]").forEach((details) => {
        details.removeAttribute("open");
      });
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => initDisclosure());
    } else {
      initDisclosure();
    }
  }

  /* —— Menu API —— */

  function initialFromUsername(username) {
    const trimmed = (username || "").trim();
    if (!trimmed) return "?";
    return trimmed.charAt(0).toUpperCase();
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeContexts(contexts) {
    if (!contexts) return [];
    if (Array.isArray(contexts)) return contexts.filter((group) => group?.items?.length);
    if (contexts.items?.length) {
      return [
        {
          key: contexts.key || contexts.label || "context",
          label: contexts.label || "context",
          activeId: contexts.activeId,
          items: contexts.items,
        },
      ];
    }
    return [];
  }

  function activeItem(group) {
    return group.items.find((item) => item.id === group.activeId) || group.items[0];
  }

  function navItemsHtml(navItems = []) {
    return navItems
      .map((item) => {
        const active = item.active ? ' class="active"' : "";
        return `<a href="${escapeHtml(item.href)}"${active}>${escapeHtml(item.label)}</a>`;
      })
      .join("\n      ");
  }

  function contextSummaryHtml(groups) {
    if (!groups.length) return "";

    return groups
      .map((group) => {
        const key = escapeHtml(group.key);
        const label = escapeHtml(group.label || group.key);
        const name = escapeHtml(activeItem(group).name);
        return `<span class="user-avatar-menu__context-line" data-context-key="${key}">
      <span class="user-avatar-menu__context-line-label">${label}</span>
      <span class="user-avatar-menu__context-line-value" data-context-name="${key}">${name}</span>
    </span>`;
      })
      .join("\n        ");
  }

  function contextSwitchHtml(groups) {
    if (!groups.length) return "";
    return `
    <button type="button" class="user-avatar-menu__context-switch" data-context-switch aria-label="Switch context" aria-expanded="false" aria-controls="user-menu-context-panel">
      ${SWITCH_ICON}
    </button>`;
  }

  function contextGroupHtml(group) {
    const key = escapeHtml(group.key);
    const label = escapeHtml(group.label || group.key);
    const current = activeItem(group);
    const options = group.items
      .map((item) => {
        const isActive = item.id === current.id ? " is-active" : "";
        return `<button type="button" class="user-avatar-menu__context-option${isActive}" role="option" data-context-key="${key}" data-context-id="${escapeHtml(item.id)}" aria-selected="${item.id === current.id ? "true" : "false"}">${escapeHtml(item.name)}</button>`;
      })
      .join("\n          ");

    return `
      <section class="user-avatar-menu__context-group" data-context-group="${key}">
        <div class="user-avatar-menu__context-heading">Switch ${label}</div>
        <div class="user-avatar-menu__context-list" role="listbox" aria-label="Switch ${label}">
          ${options}
        </div>
      </section>`;
  }

  function contextPanelHtml(groups) {
    if (!groups.length) return "";

    const sections = groups
      .map((group, index) => {
        const section = contextGroupHtml(group);
        if (index === 0) return section;
        return `<div class="user-avatar-menu__context-group-divider" role="separator"></div>${section}`;
      })
      .join("");

    return `
    <div class="user-avatar-menu__context-panel" id="user-menu-context-panel" data-context-panel hidden>
      ${sections}
    </div>`;
  }

  function avatarMarkup(initial, extraClass = "", avatarSrc = "") {
    const safeSrc = avatarSrc ? escapeHtml(avatarSrc) : "";
    const withPhoto = Boolean(safeSrc);
    const base = extraClass ? `user-avatar ${extraClass}` : "user-avatar";
    const klass = withPhoto ? `${base} user-avatar--photo` : base;
    const inner = withPhoto
      ? `<img class="user-avatar__photo" src="${safeSrc}" alt="">`
      : `<canvas class="user-avatar__sketch" aria-hidden="true"></canvas>
      <span class="user-avatar__initial" data-avatar-initial>${initial}</span>`;

    return `<span class="${klass}" data-avatar-root>${inner}</span>`;
  }

  function menuHtml({
    id = "user-menu",
    username = "user",
    displayName = "",
    avatarSrc = "",
    contexts = null,
    context = null,
    signOutLabel = "Sign out",
    signOutAction = "button",
  } = {}) {
    const groups = normalizeContexts(contexts || context);
    const initial = escapeHtml(initialFromUsername(username));
    const safeUser = escapeHtml(username);
    const safeName = escapeHtml(displayName);
    const label = escapeHtml(username || "user");
    const summary = contextSummaryHtml(groups);
    const signOut =
      signOutAction === "form"
        ? `<form method="post" action="/signout"><button type="submit" class="user-avatar-menu__item" role="menuitem">${escapeHtml(signOutLabel)}</button></form>`
        : `<button type="button" class="user-avatar-menu__item" role="menuitem" data-sign-out>${escapeHtml(signOutLabel)}</button>`;

    return `<details class="user-avatar-menu" id="${escapeHtml(id)}">
  <summary class="user-avatar-menu__trigger" aria-label="Open menu for ${label}">
    ${avatarMarkup(initial, "", avatarSrc)}
  </summary>
  <div class="user-avatar-menu__dropdown" role="menu" aria-label="User menu">
    <div class="user-avatar-menu__identity">
      ${avatarMarkup(initial, "user-avatar--lg", avatarSrc)}
      <div class="user-avatar-menu__meta">
        <span class="user-avatar-menu__username" data-username>${safeUser}</span>
        <span class="user-avatar-menu__display-name" data-display-name>${safeName}</span>
        <div class="user-avatar-menu__contexts"${groups.length ? "" : ' hidden'}>
          ${summary}
        </div>
      </div>
      ${contextSwitchHtml(groups)}
    </div>
    ${contextPanelHtml(groups)}
    <div class="user-avatar-menu__divider" role="separator"></div>
    <nav class="user-avatar-menu__nav" aria-label="Main"></nav>
    <div class="user-avatar-menu__divider user-avatar-menu__divider--before-signout" role="separator"></div>
    ${signOut}
  </div>
</details>`;
  }

  function html({
    id = "user-menu",
    username = "user",
    displayName = "",
    avatarSrc = "",
    navItems = [],
    contexts = null,
    context = null,
  } = {}) {
    const desktopNav = navItemsHtml(navItems);

    return `<nav class="app-nav app-nav--desktop" aria-label="Main">
  ${desktopNav}
</nav>
${menuHtml({ id, username, displayName, avatarSrc, contexts, context })}`;
  }

  function syncNav({
    sourceSelector = DEFAULT_NAV_SOURCE,
    targetSelector = MOBILE_NAV_TARGET,
  } = {}) {
    const source = document.querySelector(sourceSelector);
    const target = document.querySelector(targetSelector);
    if (!source || !target) return;

    target.innerHTML = "";
    source.querySelectorAll("a").forEach((link) => {
      const clone = link.cloneNode(true);
      clone.addEventListener("click", () => {
        document.querySelectorAll("details.user-avatar-menu[open]").forEach((d) => {
          d.removeAttribute("open");
        });
      });
      target.appendChild(clone);
    });
  }

  function closeContextPanel(menuRoot) {
    const panel = menuRoot?.querySelector("[data-context-panel]");
    const toggle = menuRoot?.querySelector("[data-context-switch]");
    if (!panel || !toggle) return;
    panel.classList.remove("is-open");
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  const menuContextState = new WeakMap();
  const menuSignOutState = new WeakMap();

  function bindContextSwitcher(menuRoot) {
    if (!menuRoot || menuRoot.dataset.contextSwitcherBound) return;
    menuRoot.dataset.contextSwitcherBound = "true";

    menuRoot.addEventListener("click", (e) => {
      const state = menuContextState.get(menuRoot);
      if (!state?.groups?.length) return;

      const toggle = e.target.closest("[data-context-switch]");
      if (toggle && menuRoot.contains(toggle)) {
        e.preventDefault();
        e.stopPropagation();
        const panel = menuRoot.querySelector("[data-context-panel]");
        if (!panel) return;
        const open = !panel.classList.contains("is-open");
        panel.classList.toggle("is-open", open);
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }

      const btn = e.target.closest("[data-context-id]");
      if (!btn || !menuRoot.contains(btn)) return;

      e.preventDefault();
      const key = btn.dataset.contextKey;
      const id = btn.dataset.contextId;
      const group = state.groups.find((entry) => entry.key === key);
      const item = group?.items.find((entry) => entry.id === id);
      if (!group || !item) return;

      group.activeId = id;

      const panel = menuRoot.querySelector("[data-context-panel]");
      panel?.querySelectorAll(`[data-context-key="${key}"][data-context-id]`).forEach((option) => {
        const selected = option.dataset.contextId === id;
        option.classList.toggle("is-active", selected);
        option.setAttribute("aria-selected", selected ? "true" : "false");
      });

      document.querySelectorAll(`[data-context-name="${key}"]`).forEach((el) => {
        el.textContent = item.name;
      });

      closeContextPanel(menuRoot);
      state.onContextChange?.(key, item, group);
    });
  }

  function bindSignOut(menuRoot) {
    if (!menuRoot || menuRoot.dataset.signOutBound) return;
    menuRoot.dataset.signOutBound = "true";

    menuRoot.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sign-out]");
      if (!btn || !menuRoot.contains(btn)) return;
      e.preventDefault();
      document.querySelectorAll("details.user-avatar-menu[open]").forEach((d) => {
        d.removeAttribute("open");
      });
      menuSignOutState.get(menuRoot)?.();
    });
  }

  function applyContexts({ contexts, onContextChange } = {}) {
    const groups = normalizeContexts(contexts);

    document.querySelectorAll("details.user-avatar-menu").forEach((menuRoot) => {
      if (groups.length) {
        menuContextState.set(menuRoot, { groups, onContextChange });
        bindContextSwitcher(menuRoot);
      }

      if (!groups.length) return;

      groups.forEach((group) => {
        const current = activeItem(group);
        document.querySelectorAll(`[data-context-name="${group.key}"]`).forEach((el) => {
          el.textContent = current.name;
        });
      });

      const panel = menuRoot.querySelector("[data-context-panel]");
      if (!panel) return;

      groups.forEach((group) => {
        const current = activeItem(group);
        panel.querySelectorAll(`[data-context-key="${group.key}"][data-context-id]`).forEach((btn) => {
          const selected = btn.dataset.contextId === current.id;
          btn.classList.toggle("is-active", selected);
          btn.setAttribute("aria-selected", selected ? "true" : "false");
        });
      });
    });
  }

  function apply({
    username = "user",
    displayName = "",
    avatarSrc = "",
    avatarImage = "",
    contexts = null,
    context = null,
    onContextChange,
    onSignOut,
    navSourceSelector = DEFAULT_NAV_SOURCE,
    syncNavOnApply = true,
    avatarFillColors = DEFAULT_AVATAR_FILL_COLORS,
  } = {}) {
    const initial = initialFromUsername(username);
    const imageSrc = String(avatarSrc || avatarImage || "").trim();

    document.querySelectorAll("[data-avatar-initial]").forEach((el) => {
      el.textContent = initial;
    });
    document.querySelectorAll("[data-username]").forEach((el) => {
      el.textContent = username || "user";
    });
    document.querySelectorAll("[data-display-name]").forEach((el) => {
      el.textContent = displayName || "";
    });

    document.querySelectorAll(".user-avatar-menu__trigger").forEach((trigger) => {
      trigger.setAttribute("aria-label", `Open menu for ${username || "user"}`);
    });

    if (syncNavOnApply) {
      syncNav({ sourceSelector: navSourceSelector });
    }

    applyContexts({ contexts: contexts || context, onContextChange });

    renderAvatars({ username, avatarSrc: imageSrc, avatarFillColors });

    document.querySelectorAll("details.user-avatar-menu").forEach((menuRoot) => {
      menuSignOutState.set(menuRoot, onSignOut);
      bindSignOut(menuRoot);
    });

    initDisclosure();
  }

  return {
    initialFromUsername,
    html,
    menuHtml,
    syncNav,
    applyContexts,
    applyContext: applyContexts,
    apply,
    renderAvatars,
    initDisclosure,
  };
})();

if (typeof window !== "undefined") {
  window.UserAvatarMenu = UserAvatarMenu;
  window.renderAvatarSketches = (options) => UserAvatarMenu.renderAvatars(options);
  window.initShellDisclosure = (root) => UserAvatarMenu.initDisclosure(root);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = UserAvatarMenu;
}
