/**
 * Preview-only identity helper for static HTML mockups.
 *
 * Not published to CDN. Not required by UserAvatarMenu.
 */
const ShellUser = (() => {
  const STORAGE_KEY = "shell-user";
  const DEFAULT_USER = { username: "admin", displayName: "Admin" };

  function fromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_USER };
      const data = JSON.parse(raw);
      const email = (data.email || data.username || "").trim();
      if (!email) return { ...DEFAULT_USER };
      const username = data.username || (email.includes("@") ? email.split("@")[0] : email);
      const displayName = (data.displayName || data.name || email).trim();
      return { username, displayName, email };
    } catch {
      return { ...DEFAULT_USER };
    }
  }

  function saveFromLogin({ email, displayName } = {}) {
    const trimmed = (email || "").trim();
    if (!trimmed) return;
    const username = trimmed.includes("@") ? trimmed.split("@")[0] : trimmed;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        username,
        displayName: (displayName || trimmed).trim(),
        email: trimmed,
      })
    );
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  /** Prefer a server-provided display name when present; otherwise use stored session or default. */
  function resolve(displayName) {
    const name = (displayName || "").trim();
    if (name) return { username: name, displayName: name };
    return fromStorage();
  }

  return { fromStorage, saveFromLogin, clear, resolve, DEFAULT_USER, STORAGE_KEY };
})();

if (typeof window !== "undefined") {
  window.ShellUser = ShellUser;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = ShellUser;
}
