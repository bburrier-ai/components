const DEMO_CONTEXTS = [
  {
    key: "company",
    label: "company",
    activeId: localStorage.getItem("preview-company-id") || "consulting",
    items: [
      { id: "consulting", name: "Northwind Consulting" },
      { id: "labs", name: "Cascade Labs LLC" },
    ],
  },
  {
    key: "customer",
    label: "customer",
    activeId: localStorage.getItem("preview-customer-id") || "summit",
    items: [
      { id: "summit", name: "Summit Digital LLC" },
      { id: "acme", name: "Acme Industries" },
      { id: "harbor", name: "Harbor Media Group" },
    ],
  },
];

function updateDemoLabels() {
  const company = DEMO_CONTEXTS[0].items.find((item) => item.id === DEMO_CONTEXTS[0].activeId);
  const customer = DEMO_CONTEXTS[1].items.find((item) => item.id === DEMO_CONTEXTS[1].activeId);

  const companyEl = document.getElementById("active-company-label");
  const customerEl = document.getElementById("active-customer-label");
  if (companyEl && company) companyEl.textContent = company.name;
  if (customerEl && customer) customerEl.textContent = customer.name;
}

function initMenu() {
  UserAvatarMenu.apply({
    username: document.getElementById("input-username")?.value || "admin",
    displayName: document.getElementById("input-display-name")?.value || "Admin",
    avatarSrc: document.getElementById("input-avatar-src")?.value || "",
    contexts: DEMO_CONTEXTS,
    onContextChange: (key, item) => {
      const group = DEMO_CONTEXTS.find((entry) => entry.key === key);
      if (!group) return;
      group.activeId = item.id;
      localStorage.setItem(`preview-${key}-id`, item.id);
      updateDemoLabels();
    },
    onSignOut: () => {
      const hint = document.getElementById("sign-out-hint");
      if (hint) hint.hidden = false;
    },
  });

  updateDemoLabels();
}

document.getElementById("user-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  initMenu();
});

initMenu();
