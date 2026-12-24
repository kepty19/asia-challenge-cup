const NAV = [
  { href: "index.html", id: "home", label: "Home" },
  { href: "cup.html?tour=JP2027", id: "japan", label: "Japan" },
  { href: "cup.html?tour=TH2027", id: "thailand", label: "Thailand" },
  { href: "gallery.html", id: "gallery", label: "Gallery" }
];

const LANG_LABELS = { ja: "日本語", en: "English", th: "ไทย" };

function i18n() {
  return window.CILIE_I18N;
}

function currentTourId() {
  if (document.body.dataset.page !== "cup") return "";
  return new URLSearchParams(location.search).get("tour") === "TH2027" ? "TH2027" : "JP2027";
}

function currentNavId() {
  const page = document.body.dataset.page;
  if (page !== "cup") return page;
  return currentTourId() === "TH2027" ? "thailand" : "japan";
}

function navLabel(item) {
  return i18n()?.t(`chrome.nav.${item.id}`, item.label) || item.label;
}

function currentTourName() {
  return currentTourId() === "TH2027"
    ? "AMAZING THAILAND ASIA CHAMPIONSHIP 2027"
    : "BAY GULLS ASIA CUP in Japan";
}

function renderChrome() {
  const page = currentNavId();
  const header = document.querySelector("[data-header]");
  const footer = document.querySelector("[data-footer]");
  const lang = i18n()?.getLang() || "ja";
  const menuLabel = i18n()?.t("chrome.menu", "Menu") || "Menu";
  if (header) {
    header.innerHTML = `
      <a class="brand" href="index.html">
        <img src="assets/cilie-logo.webp" alt="Cilie Sports Club">
        <span class="brand-name">
          <strong>ASIA CHAMPIONSHIP</strong>
          <span>Cilie Sports Club</span>
        </span>
      </a>
      <nav class="nav" data-nav>
        ${NAV.map((item) => `<a href="${item.href}" class="${page === item.id ? "is-active" : ""}">${navLabel(item)}</a>`).join("")}
      </nav>
      <button class="menu-toggle" type="button" data-menu>${menuLabel}</button>
      <div class="lang-switch" data-lang-switch>
        <button class="lang-btn" type="button" data-lang-toggle aria-expanded="false" aria-label="${i18n()?.t("chrome.lang", "言語") || "言語"}">
          <span>${LANG_LABELS[lang]}</span>
        </button>
        <div class="lang-menu" data-lang-menu hidden>
          ${Object.entries(LANG_LABELS).map(([id, label]) => `
            <button type="button" data-lang="${id}" class="${id === lang ? "is-on" : ""}">${label}</button>
          `).join("")}
        </div>
      </div>
    `;
  }
  if (footer) {
    footer.innerHTML = `
      <div class="footer-grid">
        <div>
          <h4>${i18n()?.t("chrome.presented", "Presented By") || "Presented By"}</h4>
          <p>Cilie Sports Club<br>${currentTourId() ? currentTourName() : "BAY GULLS ASIA CUP in Japan<br>AMAZING THAILAND ASIA CHAMPIONSHIP 2027"}</p>
          <p class="footer-contact">JP (+66) 94-310-0724<br>TH (+66) 99-330-9090</p>
        </div>
        <div>
          <h4>${i18n()?.t("chrome.navigate", "Navigate") || "Navigate"}</h4>
          <p class="footer-nav">${NAV.map((item) => `<a href="${item.href}">${navLabel(item)}</a>`).join("")}</p>
        </div>
      </div>
      <div class="legal">
        <span>© ${new Date().getFullYear()} Asia Championship / Cilie Sports Club</span>
      </div>
    `;
  }
}

function bindMenu() {
  const toggle = document.querySelector("[data-menu]");
  const nav = document.querySelector("[data-nav]");
  const header = document.querySelector(".site-header");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    header?.classList.toggle("is-menu-open", open);
    const lang = i18n()?.getLang() || "ja";
    toggle.textContent = open
      ? (i18n()?.t("chrome.close", "Close") || "Close")
      : (i18n()?.t("chrome.menu", "Menu") || "Menu");
    if (lang === "ja") toggle.textContent = open ? "Close" : "Menu";
  });
}

function bindLangSwitch() {
  const wrap = document.querySelector("[data-lang-switch]");
  const toggle = document.querySelector("[data-lang-toggle]");
  const menu = document.querySelector("[data-lang-menu]");
  if (!wrap || !toggle || !menu) return;
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    wrap.classList.toggle("is-open", open);
  });
  menu.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      i18n()?.setLang(button.dataset.lang);
    });
  });
}

function bindLangDismiss() {
  if (bindLangDismiss.bound) return;
  bindLangDismiss.bound = true;
  document.addEventListener("click", (event) => {
    const wrap = document.querySelector("[data-lang-switch]");
    const toggle = document.querySelector("[data-lang-toggle]");
    const menu = document.querySelector("[data-lang-menu]");
    if (!wrap || !toggle || !menu || wrap.contains(event.target)) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    wrap.classList.remove("is-open");
  });
}

function bindHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
  onScroll();
  if (bindHeader.bound) return;
  bindHeader.bound = true;
  window.addEventListener("scroll", () => {
    document.querySelector(".site-header")?.classList.toggle("is-scrolled", window.scrollY > 20);
  }, { passive: true });
}

function bindReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;
  const show = (node) => node.classList.add("is-in");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        show(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
  nodes.forEach((node) => io.observe(node));
  requestAnimationFrame(() => {
    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) show(node);
    });
  });
}

function bindSwitch(btnSel, panelSel, key) {
  const buttons = document.querySelectorAll(btnSel);
  const panels = document.querySelectorAll(panelSel);
  if (!buttons.length) return;
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset[key];
      buttons.forEach((b) => b.classList.toggle("is-on", b === btn));
      panels.forEach((panel) => {
        panel.hidden = panel.dataset[`${key}Panel`] !== id;
      });
    });
  });
}

function bindCup() {
  bindSwitch("[data-edition]", "[data-edition-panel]", "edition");
  document.querySelectorAll("[data-edition-panel]").forEach((edition) => {
    const buttons = edition.querySelectorAll("[data-stage]");
    const panels = edition.querySelectorAll("[data-stage-panel]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.stage;
        buttons.forEach((b) => b.classList.toggle("is-on", b === btn));
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.stagePanel !== id;
        });
      });
    });
  });
}

function bindForm() {
  const form = document.querySelector("[data-inquiry]");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = form.querySelector("[data-form-note]");
    if (note) {
      note.textContent = i18n()?.t("form.note", "送信後、弊社スタッフが確認次第、連絡差し上げます。") || "送信後、弊社スタッフが確認次第、連絡差し上げます。";
    }
    form.reset();
  });
}

function bindPreloader() {
  const loader = document.querySelector("[data-preloader]");
  if (!loader) return;
  const done = () => loader.classList.add("is-done");
  window.addEventListener("load", () => setTimeout(done, 650));
  setTimeout(done, 1800);
}

function refreshChrome() {
  renderChrome();
  bindMenu();
  bindLangSwitch();
  bindLangDismiss();
  bindHeader();
  i18n()?.applyI18n();
}

i18n()?.applyI18n();
refreshChrome();
bindReveal();
bindCup();
bindForm();
bindPreloader();
if (window.CILIE_I18N) bindExternalLinksSafe();

function bindExternalLinksSafe() {
  document.querySelectorAll("[data-external-link]").forEach((link) => {
    const url = window.CILIE_I18N.EXTERNAL_LINKS[link.dataset.externalLink];
    if (url) {
      link.href = url;
      link.target = "_blank";
      link.rel = "noreferrer";
    } else {
      link.href = "#";
      link.addEventListener("click", (event) => event.preventDefault());
    }
  });
}

window.addEventListener("cilie:lang", () => {
  refreshChrome();
});
