import { APPS, CATEGORIES, PRESET_PACKS } from './data/apps.js';

const CAT_ICONS = {
  grid: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>',
  cpu: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"></path></svg>',
  globe: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
  code: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
  gamepad: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><rect x="2" y="6" width="20" height="12" rx="4"></rect></svg>',
  layers: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
  wrench: '<svg class="cat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>',
};

const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="14" height="14"><polyline points="20 6 9 17 4 12"></polyline></svg>';

const state = {
  os: detectOS(),
  distro: 'arch',
  category: 'all',
  search: '',
  selectedIds: new Set(),
};

// DOM elements
const osBtns = document.querySelectorAll('.os-btn');
const osPill = document.getElementById('os-pill');
const linuxDistroWrap = document.getElementById('linux-distro-wrap');
const distroBtns = document.querySelectorAll('.distro-btn');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const packsGrid = document.getElementById('packs-grid');
const categoriesBar = document.getElementById('categories-bar');
const appsGrid = document.getElementById('apps-grid');
const resultsCount = document.getElementById('results-count');
const emptyState = document.getElementById('empty-state');
const selectVisibleBtn = document.getElementById('select-visible-btn');
const deselectAllBtn = document.getElementById('deselect-all-btn');
const commandDock = document.getElementById('command-dock');
const dockCount = document.getElementById('dock-count');
const combinedCommandEl = document.getElementById('combined-command');
const copyAllBtn = document.getElementById('copy-all-btn');
const downloadScriptBtn = document.getElementById('download-script-btn');
const clearDockBtn = document.getElementById('clear-dock-btn');
const toastEl = document.getElementById('toast');

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  reveals.forEach((el) => observer.observe(el));
}

function detectOS() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('win')) return 'windows';
  if (ua.includes('mac')) return 'mac';
  return 'linux';
}

function getAppCommand(app, os = state.os, distro = state.distro) {
  if (os === 'windows') {
    const w = app.windows;
    if (!w) return null;
    if (w.custom) return w.custom;
    return `winget install -e --id ${w.pkg} --accept-package-agreements --accept-source-agreements`;
  }
  if (os === 'mac') {
    const m = app.mac;
    if (!m) return null;
    if (m.custom) return m.custom;
    if (m.cask) return `brew install --cask ${m.cask}`;
    return `brew install ${m.formula}`;
  }
  const l = app.linux;
  if (!l) return null;
  if (l.custom) return l.custom;

  if (distro === 'arch') {
    if (l.arch) {
      return l.aur ? `paru -S --needed --noconfirm ${l.arch}` : `sudo pacman -S --needed --noconfirm ${l.arch}`;
    }
    if (l.flatpak) return `flatpak install -y flathub ${l.flatpak}`;
  }
  if (distro === 'ubuntu') {
    if (l.ubuntu) {
      return l.ubuntu.startsWith('curl ') ? l.ubuntu : `sudo apt install -y ${l.ubuntu}`;
    }
    if (l.flatpak) return `flatpak install -y flathub ${l.flatpak}`;
  }
  if (distro === 'fedora') {
    if (l.fedora) return `sudo dnf install -y ${l.fedora}`;
    if (l.flatpak) return `flatpak install -y flathub ${l.flatpak}`;
  }
  if (distro === 'flatpak') {
    if (l.flatpak) return `flatpak install -y flathub ${l.flatpak}`;
    if (l.arch) return l.aur ? `paru -S --needed --noconfirm ${l.arch}` : `sudo pacman -S --needed --noconfirm ${l.arch}`;
  }
  return null;
}

function buildCombinedCommand() {
  const selectedApps = APPS.filter((a) => state.selectedIds.has(a.id));
  if (selectedApps.length === 0) return '';

  if (state.os === 'windows') {
    const cmds = selectedApps.map((a) => getAppCommand(a)).filter(Boolean);
    return cmds.join(' ; ');
  }

  if (state.os === 'mac') {
    const formulas = [];
    const casks = [];
    const customs = [];
    for (const a of selectedApps) {
      if (a.mac?.custom) customs.push(a.mac.custom);
      else if (a.mac?.cask) casks.push(a.mac.cask);
      else if (a.mac?.formula) formulas.push(a.mac.formula);
    }
    const parts = [];
    if (formulas.length) parts.push(`brew install ${formulas.join(' ')}`);
    if (casks.length) parts.push(`brew install --cask ${casks.join(' ')}`);
    parts.push(...customs);
    return parts.join(' && ');
  }

  const pacmanPkgs = [];
  const aurPkgs = [];
  const aptPkgs = [];
  const dnfPkgs = [];
  const flatpaks = [];
  const customs = [];

  for (const a of selectedApps) {
    const l = a.linux;
    if (!l) continue;
    if (l.custom) {
      customs.push(l.custom);
      continue;
    }
    if (state.distro === 'arch') {
      if (l.arch) {
        if (l.aur) aurPkgs.push(l.arch);
        else pacmanPkgs.push(l.arch);
      } else if (l.flatpak) flatpaks.push(l.flatpak);
    } else if (state.distro === 'ubuntu') {
      if (l.ubuntu) {
        if (l.ubuntu.startsWith('curl ')) customs.push(l.ubuntu);
        else aptPkgs.push(l.ubuntu);
      } else if (l.flatpak) flatpaks.push(l.flatpak);
    } else if (state.distro === 'fedora') {
      if (l.fedora) dnfPkgs.push(l.fedora);
      else if (l.flatpak) flatpaks.push(l.flatpak);
    } else if (state.distro === 'flatpak') {
      if (l.flatpak) flatpaks.push(l.flatpak);
      else if (l.arch) {
        if (l.aur) aurPkgs.push(l.arch);
        else pacmanPkgs.push(l.arch);
      }
    }
  }

  const parts = [];
  if (pacmanPkgs.length) parts.push(`sudo pacman -S --needed --noconfirm ${pacmanPkgs.join(' ')}`);
  if (aurPkgs.length) parts.push(`paru -S --needed --noconfirm ${aurPkgs.join(' ')}`);
  if (aptPkgs.length) parts.push(`sudo apt update && sudo apt install -y ${aptPkgs.join(' ')}`);
  if (dnfPkgs.length) parts.push(`sudo dnf install -y ${dnfPkgs.join(' ')}`);
  if (flatpaks.length) parts.push(`flatpak install -y flathub ${flatpaks.join(' ')}`);
  parts.push(...customs);
  return parts.join(' && ');
}

function getFilteredApps() {
  const q = state.search.trim().toLowerCase();
  return APPS.filter((app) => {
    const cmd = getAppCommand(app);
    if (!cmd) return false;
    if (state.category !== 'all' && app.category !== state.category) return false;
    if (!q) return true;
    return (
      app.name.toLowerCase().includes(q) ||
      app.desc.toLowerCase().includes(q) ||
      app.tags.some((t) => t.toLowerCase().includes(q)) ||
      cmd.toLowerCase().includes(q)
    );
  });
}

function updateOsPill() {
  const activeBtn = document.querySelector(`.os-btn[data-os="${state.os}"]`);
  if (!activeBtn) return;
  osBtns.forEach((b) => b.classList.toggle('active', b.dataset.os === state.os));
  osPill.style.width = `${activeBtn.offsetWidth}px`;
  osPill.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  linuxDistroWrap.classList.toggle('hidden', state.os !== 'linux');
}

function renderPacks() {
  packsGrid.innerHTML = PRESET_PACKS.map((pack) => {
    const allSelected = pack.appIds.every((id) => state.selectedIds.has(id));
    return `
      <div class="pack-card ${allSelected ? 'active' : ''}" data-pack="${pack.id}">
        <div>
          <div class="pack-title">${pack.name}</div>
          <div class="pack-desc">${pack.desc}</div>
        </div>
        <span class="pack-badge">${allSelected ? 'Tanlandi' : pack.badge}</span>
      </div>
    `;
  }).join('');

  packsGrid.querySelectorAll('.pack-card').forEach((card) => {
    card.addEventListener('click', () => {
      const pack = PRESET_PACKS.find((p) => p.id === card.dataset.pack);
      if (!pack) return;
      const allSelected = pack.appIds.every((id) => state.selectedIds.has(id));
      pack.appIds.forEach((id) => {
        if (allSelected) state.selectedIds.delete(id);
        else state.selectedIds.add(id);
      });
      showToast(allSelected ? `${pack.name} bekor qilindi` : `${pack.name} to‘plami tanlandi!`);
      renderAll();
    });
  });
}

function renderCategories() {
  categoriesBar.innerHTML = CATEGORIES.map((cat) => `
    <button class="cat-btn ${state.category === cat.id ? 'active' : ''}" data-cat="${cat.id}">
      ${CAT_ICONS[cat.icon] || ''}
      <span>${cat.label}</span>
    </button>
  `).join('');

  categoriesBar.querySelectorAll('.cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderCategories();
      renderApps();
    });
  });
}

function renderApps() {
  const filtered = getFilteredApps();
  resultsCount.textContent = `${filtered.length} ta ilova topildi (${state.os.toUpperCase()})`;
  deselectAllBtn.classList.toggle('hidden', state.selectedIds.size === 0);

  if (filtered.length === 0) {
    appsGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  appsGrid.innerHTML = filtered
    .map((app, index) => {
      const cmd = getAppCommand(app);
      const isSelected = state.selectedIds.has(app.id);
      const catLabel = CATEGORIES.find((c) => c.id === app.category)?.label || app.category;
      const iconUrl = `https://cdn.simpleicons.org/${app.iconSlug}/${app.color.replace('#', '')}`;
      const initials = app.name.slice(0, 2).toUpperCase();

      return `
        <article
          class="app-card ${isSelected ? 'selected' : ''}"
          data-id="${app.id}"
          data-category="${app.category}"
          style="animation-delay: ${Math.min(index * 24, 360)}ms"
        >
          <div class="card-top">
            <div class="app-identity">
              <div class="app-icon-box">
                <img
                  src="${iconUrl}"
                  alt="${app.name}"
                  loading="lazy"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
                />
                <span class="app-icon-fallback" style="display:none">${initials}</span>
              </div>
              <div>
                <div class="app-name">${app.name}</div>
                <span class="app-cat-pill">${catLabel}</span>
              </div>
            </div>
            <div class="select-check" aria-hidden="true">${CHECK_SVG}</div>
          </div>

          <p class="app-desc">${app.desc}</p>

          <div class="card-cmd-row" title="${escapeHtml(cmd)}">
            <code class="card-cmd-text">${escapeHtml(cmd)}</code>
            <button class="copy-mini-btn" data-copy="${escapeHtml(cmd)}">Nusxa</button>
          </div>
        </article>
      `;
    })
    .join('');

  appsGrid.querySelectorAll('.app-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.copy-mini-btn')) return;
      const id = card.dataset.id;
      if (state.selectedIds.has(id)) state.selectedIds.delete(id);
      else state.selectedIds.add(id);
      renderAll();
    });
  });

  appsGrid.querySelectorAll('.copy-mini-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      copyText(btn.dataset.copy, 'Buyruq nusxalandi!');
    });
  });
}

function renderDock() {
  const count = state.selectedIds.size;
  if (count === 0) {
    commandDock.classList.add('hidden');
    return;
  }
  commandDock.classList.remove('hidden');
  dockCount.textContent = count;
  combinedCommandEl.textContent = buildCombinedCommand();
}

function renderAll() {
  renderPacks();
  renderCategories();
  renderApps();
  renderDock();
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(msg);
  }
}

// Event Listeners

osBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.os = btn.dataset.os;
    updateOsPill();
    renderAll();
  });
});

distroBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.distro = btn.dataset.distro;
    distroBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderApps();
    renderDock();
  });
});

searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  clearSearchBtn.classList.toggle('hidden', !state.search);
  renderApps();
});

clearSearchBtn.addEventListener('click', () => {
  state.search = '';
  searchInput.value = '';
  clearSearchBtn.classList.add('hidden');
  renderApps();
  searchInput.focus();
});

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
});

selectVisibleBtn.addEventListener('click', () => {
  getFilteredApps().forEach((a) => state.selectedIds.add(a.id));
  renderAll();
});

deselectAllBtn.addEventListener('click', () => {
  state.selectedIds.clear();
  renderAll();
});

copyAllBtn.addEventListener('click', () => {
  const cmd = buildCombinedCommand();
  if (cmd) copyText(cmd, 'Barcha buyruqlar nusxalandi!');
});

clearDockBtn.addEventListener('click', () => {
  state.selectedIds.clear();
  renderAll();
});

downloadScriptBtn.addEventListener('click', () => {
  const cmd = buildCombinedCommand();
  if (!cmd) return;
  const isWin = state.os === 'windows';
  const ext = isWin ? 'ps1' : 'sh';
  const header = isWin
    ? '# SetupHub - Windows O\'rnatish Skripti\n'
    : '#!/usr/bin/env bash\n# SetupHub - Linux/macOS O\'rnatish Skripti\nset -e\n\n';
  const blob = new Blob([header + cmd + '\n'], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `setuphub-${state.os}.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`setuphub-${state.os}.${ext} yuklab olindi!`);
});

window.addEventListener('resize', updateOsPill);

// Init
window.addEventListener('DOMContentLoaded', () => {
document.documentElement.setAttribute('data-theme', 'phoenix');
initScrollReveal();
  updateOsPill();
  renderAll();
});

// === Intro Splash & Multi-Language (UZ / RU / EN) ===
const TRANSLATIONS = {
  uz: {
    navHow: 'Qanday ishlaydi?',
    navApps: 'Ilovalar',
    landingTitle: 'Yangi PC‘ni <span class="gradient-text">1 daqiqada</span><br />to‘liq sozlang',
    landingSub: 'Har bir dasturni saytma-sayt qidirib yuklab olishni unuting. SetupHub orqali kerakli ilovalarni belgilang va bitta terminal buyrug‘i bilan hammasini avtomatik o‘rnating.',
    landingCta: 'Ilovalarni tanlash',
    step1Title: 'Operatsion tizimni tanlang',
    step1Desc: 'Yuqoridagi paneldan <strong>Windows</strong> (<code>winget</code>), <strong>macOS</strong> (<code>brew</code>) yoki <strong>Linux</strong> (<code>Arch</code>, <code>Ubuntu</code>, <code>Fedora</code>, <code>Flatpak</code>) ni tanlang.',
    step2Title: 'Ilovalarni belgilang',
    step2Desc: '39+ ta tayyor ilova, AI vositalar va tezkor to‘plamlardan keraklilarini bir bosishda tanlang.',
    step3Title: 'Terminalga tashlang',
    step3Desc: 'Pastda tayyor bo‘lgan buyruqni nusxalab terminalga qo‘ying yoki <code>.sh</code> / <code>.ps1</code> skriptni yuklab olib ishga tushiring.',
  },
  ru: {
    navHow: 'Как это работает?',
    navApps: 'Приложения',
    landingTitle: 'Настройте новый ПК <span class="gradient-text">за 1 минуту</span>',
    landingSub: 'Забудьте о поиске и скачивании программ по отдельности. Выберите нужные приложения в SetupHub и установите всё одной командой в терминале.',
    landingCta: 'Выбрать приложения',
    step1Title: 'Выберите ОС',
    step1Desc: 'На верхней панели выберите <strong>Windows</strong> (<code>winget</code>), <strong>macOS</strong> (<code>brew</code>) или <strong>Linux</strong> (<code>Arch</code>, <code>Ubuntu</code>, <code>Fedora</code>, <code>Flatpak</code>).',
    step2Title: 'Отметьте программы',
    step2Desc: 'Выбирайте из 39+ готовых приложений, AI-инструментов и быстрых наборов в один клик.',
    step3Title: 'Запустите в терминале',
    step3Desc: 'Скопируйте готовую команду внизу и вставьте в терминал или скачайте скрипт <code>.sh</code> / <code>.ps1</code>.',
  },
  en: {
    navHow: 'How it works',
    navApps: 'Apps',
    landingTitle: 'Set up your new PC <span class="gradient-text">in 1 minute</span>',
    landingSub: 'Stop hunting for installers one by one. Pick your favorite apps in SetupHub and install everything automatically with a single terminal command.',
    landingCta: 'Browse Apps',
    step1Title: 'Choose your OS',
    step1Desc: 'Select <strong>Windows</strong> (<code>winget</code>), <strong>macOS</strong> (<code>brew</code>), or <strong>Linux</strong> (<code>Arch</code>, <code>Ubuntu</code>, <code>Fedora</code>, <code>Flatpak</code>) from the top bar.',
    step2Title: 'Pick your apps',
    step2Desc: 'Select from 39+ curated apps, AI tools, and quick-start bundles with a single click.',
    step3Title: 'Run in terminal',
    step3Desc: 'Copy the generated command below into your terminal or download the <code>.sh</code> / <code>.ps1</code> script.',
  },
};

function applyLanguage(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.uz;
  localStorage.setItem('setuphub-lang', lang);
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.innerHTML = dict[key];
  });
}

function initIntroAndLang() {
  const splash = document.getElementById('intro-splash');
  if (splash) {
    setTimeout(() => splash.classList.add('hide'), 900);
  }
  const savedLang = localStorage.getItem('setuphub-lang') || 'uz';
  applyLanguage(savedLang);
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });
}

initIntroAndLang();
