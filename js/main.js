/* ============================================================
   VAULTIQ — Finance Dashboard
   main.js  |  Shared scripts for all pages
   ============================================================ */

/* ── NAV DATA ─────────────────────────────────────────────────
   Single source of truth for all navigation links.
   Pages pass their root prefix so hrefs resolve correctly.
   ─────────────────────────────────────────────────────────── */
const NAV = {
  main: [
    { href: 'index.html',              icon: '📊', label: 'Overview'      },
    { href: 'pages/analytics.html',    icon: '📈', label: 'Analytics'     },
    { href: 'pages/transactions.html', icon: '💳', label: 'Transactions', badge: '12' },
    { href: 'pages/reports.html',      icon: '📋', label: 'Reports'       },
  ],
  manage: [
    { href: 'pages/users.html',         icon: '👥', label: 'Users'         },
    { href: 'pages/notifications.html', icon: '🔔', label: 'Notifications', badge: '3', badgeClass: 'danger' },
    { href: 'pages/settings.html',      icon: '⚙️', label: 'Settings'      },
  ]
};

const ADMIN = { initials: 'AM', name: 'Alex Morgan', role: 'Admin' };

/* ── BUILD SIDEBAR ────────────────────────────────────────────
   Called by each page's inline script with a root prefix.
   prefix = '' for index.html, '../' for pages/*.html
   ─────────────────────────────────────────────────────────── */
function buildNav(prefix = '') {
  const currentFile = location.pathname.split('/').pop() || 'index.html';

  function renderLinks(links) {
    return links.map(({ href, icon, label, badge, badgeClass }) => {
      const file = href.split('/').pop();
      const active = file === currentFile ? 'active' : '';
      const badgeHtml = badge
        ? `<span class="nav-badge ${badgeClass || ''}">${badge}</span>`
        : '';
      // href is already a root-relative path like 'index.html' or 'pages/analytics.html'
      // prefix resolves it from the current page's location
      return `
        <a href="${prefix}${href}" class="nav-link ${active}">
          <span class="nav-icon" aria-hidden="true">${icon}</span>
          ${label}
          ${badgeHtml}
        </a>`;
    }).join('');
  }

  const sidebarHTML = `
    <div class="sidebar-logo" aria-label="VaultIQ">
      <div class="logo-mark" aria-hidden="true">💰</div>
      <div class="logo-text">Vault<em>IQ</em></div>
    </div>

    <nav class="sidebar-nav" aria-label="Main navigation">
      <div class="nav-group">
        <span class="nav-label">Main</span>
        ${renderLinks(NAV.main)}
      </div>
      <div class="nav-group">
        <span class="nav-label">Manage</span>
        ${renderLinks(NAV.manage)}
      </div>
    </nav>

    <footer class="sidebar-footer">
      <div class="user-pill">
        <div class="user-avatar" aria-hidden="true">${ADMIN.initials}</div>
        <div class="user-info">
          <div class="user-name">${ADMIN.name}</div>
          <div class="user-role">${ADMIN.role}</div>
        </div>
      </div>
    </footer>
  `;

  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.innerHTML = sidebarHTML;
}

/* ── SIDEBAR MOBILE TOGGLE ──────────────────────────────────── */
function initMobileMenu() {
  const sidebar        = document.getElementById('sidebar');
  const menuBtn        = document.getElementById('mobileMenuBtn');
  const overlay        = document.getElementById('sidebarOverlay');

  if (!menuBtn || !sidebar) return;

  function openSidebar() {
    sidebar.classList.add('open');
    if (overlay) overlay.classList.add('open');
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
  }

  menuBtn.addEventListener('click', () =>
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar()
  );
  if (overlay) overlay.addEventListener('click', closeSidebar);
}

/* ── NOTIFICATIONS PANEL ────────────────────────────────────── */
function initNotifications() {
  const btn     = document.getElementById('notifBtn');
  const overlay = document.getElementById('notifOverlay');
  const clearBtn= document.getElementById('clearNotifs');

  if (!btn || !overlay) return;

  btn.addEventListener('click', e => {
    e.stopPropagation();
    overlay.classList.toggle('open');
  });

  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') overlay.classList.remove('open');
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      overlay.querySelectorAll('.notif-item.unread').forEach(el => {
        el.classList.remove('unread');
        const dot = el.querySelector('.notif-indicator');
        if (dot) { dot.classList.remove('unread'); dot.classList.add('read'); }
      });
      const dot = document.querySelector('.notif-dot');
      if (dot) dot.style.display = 'none';
    });
  }
}

/* ── CHART TABS ─────────────────────────────────────────────── */
function initChartTabs() {
  document.querySelectorAll('.chart-tabs').forEach(group => {
    group.querySelectorAll('.chart-tab').forEach(tab => {
      tab.addEventListener('click', function () {
        group.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
      });
    });
  });
}

/* ── COUNT-UP ANIMATION ─────────────────────────────────────── */
function animateCount(el, target, prefix = '', suffix = '', decimals = 0) {
  const duration = 1100;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    const value    = target * ease;
    el.textContent = prefix +
      value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
      suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initCountUps() {
  document.querySelectorAll('[data-count]').forEach(el => {
    animateCount(
      el,
      parseFloat(el.dataset.count),
      el.dataset.prefix  || '',
      el.dataset.suffix  || '',
      parseInt(el.dataset.decimals) || 0
    );
  });
}

/* ── TABLE SEARCH ───────────────────────────────────────────── */
function initTableSearch(inputId, tableBodyId) {
  const input = document.getElementById(inputId);
  const tbody = tableBodyId ? document.getElementById(tableBodyId) : null;

  if (!input) return;

  input.addEventListener('input', function () {
    const val = this.value.toLowerCase();
    const rows = tbody
      ? tbody.querySelectorAll('tr')
      : document.querySelectorAll('tbody tr');
    rows.forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(val) ? '' : 'none';
    });
  });
}

/* ── SETTINGS TABS ──────────────────────────────────────────── */
function initSettingsTabs() {
  const navItems = document.querySelectorAll('.settings-nav-item');
  if (!navItems.length) return;

  navItems.forEach(item => {
    item.addEventListener('click', function () {
      navItems.forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      document.querySelectorAll('[id^="tab-"]').forEach(t => t.hidden = true);
      const tab = document.getElementById('tab-' + this.dataset.tab);
      if (tab) tab.hidden = false;
    });
  });
}

/* ── SAVED FEEDBACK ─────────────────────────────────────────── */
function showSavedFeedback(msgId = 'savedMsg') {
  const el = document.getElementById(msgId);
  if (!el) return;
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, 2500);
}

/* ── MODAL HELPERS ──────────────────────────────────────────── */
function openModal(id)  { const m = document.getElementById(id); if (m) m.classList.add('open'); }
function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.remove('open'); }

/* ── PAGINATION BUTTONS ─────────────────────────────────────── */
function initPagination() {
  document.querySelectorAll('.pagination-btns .page-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const skip = ['‹','›','...'];
      if (skip.includes(this.textContent.trim())) return;
      this.closest('.pagination-btns')
        .querySelectorAll('.page-btn')
        .forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

/* ── INIT ALL ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initNotifications();
  initChartTabs();
  initCountUps();
  initSettingsTabs();
  initPagination();
});
