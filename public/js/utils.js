/**
 * Mini Checkout Quality — Shared Utilities
 * Toast system, API helpers, sidebar & common functions
 */

const API = '';

// ─── Toast System ───

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    const icon = type === 'success' ? '✅' : '❌';
    toast.innerHTML = `<span>${icon}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease-in forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ─── API Helpers ───

async function apiFetch(url, options = {}) {
    const res = await fetch(`${API}${url}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });
    const data = await res.json();
    if (!res.ok) {
        showToast(data.message || 'Erro desconhecido', 'error');
        return null;
    }
    return data;
}

// ─── Button Loading ───

function setLoading(btn, loading, text) {
    if (loading) {
        btn.dataset.originalHtml = btn.innerHTML;
        btn.innerHTML = `<span class="spinner"></span> ${text || 'Aguarde...'}`;
        btn.disabled = true;
    } else {
        btn.innerHTML = btn.dataset.originalHtml || btn.innerHTML;
        btn.disabled = false;
    }
}

// ─── Number Formatting ───

function formatCurrency(value) {
    return `R$ ${Number(value).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function padId(id) {
    return String(id).padStart(3, '0');
}

// ─── Sidebar ───

function initSidebar() {
    const toggle = document.getElementById('mobileToggle');
    const sidebar = document.getElementById('sidebar');
    if (toggle && sidebar) {
        toggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar--open');
        });
    }

    // Update sidebar badges
    updateSidebarBadges();
}

async function updateSidebarBadges() {
    try {
        const [produtos, pedidos] = await Promise.all([
            fetch(`${API}/produtos`).then(r => r.json()),
            fetch(`${API}/pedidos`).then(r => r.json()),
        ]);

        const badgeProdutos = document.getElementById('badgeProdutos');
        const badgePedidos = document.getElementById('badgePedidos');
        if (badgeProdutos) badgeProdutos.textContent = produtos.length;
        if (badgePedidos) badgePedidos.textContent = pedidos.length;
    } catch (e) {
        // silently fail
    }
}

// ─── Sidebar HTML template ───

function getSidebarHTML(activePage) {
    const pages = [
        { id: 'dashboard', icon: '📊', label: 'Dashboard', href: '/' },
        { id: 'produtos', icon: '📦', label: 'Produtos', href: '/produtos.html', badgeId: 'badgeProdutos' },
        { id: 'pedidos', icon: '📑', label: 'Pedidos', href: '/pedidos.html', badgeId: 'badgePedidos' },
        { id: 'novo-pedido', icon: '🛒', label: 'Novo Pedido', href: '/novo-pedido.html' },
    ];

    return `
    <button class="mobile-toggle" id="mobileToggle">☰</button>
    <aside class="sidebar" id="sidebar">
      <a class="sidebar__brand" href="/">
        <div class="sidebar__logo">🛒</div>
        <div class="sidebar__brand-text">Mini <span>Checkout</span></div>
      </a>

      <div class="sidebar__section">
        <div class="sidebar__section-title">Menu</div>
        <nav>
          <ul class="sidebar__nav">
            ${pages.map(p => `
              <li>
                <a class="sidebar__link ${activePage === p.id ? 'sidebar__link--active' : ''}" href="${p.href}">
                  <span class="sidebar__link-icon">${p.icon}</span>
                  ${p.label}
                  ${p.badgeId ? `<span class="sidebar__link-badge" id="${p.badgeId}">0</span>` : ''}
                </a>
              </li>
            `).join('')}
          </ul>
        </nav>
      </div>

      <div class="sidebar__footer">
        <div class="sidebar__version">v1.0.0 • Qualidade</div>
      </div>
    </aside>
  `;
}

// ─── Page Init ───

function initPage(activePage) {
    // Insert sidebar
    document.body.insertAdjacentHTML('afterbegin', `
    <div class="toast-container" id="toastContainer"></div>
    ${getSidebarHTML(activePage)}
  `);

    initSidebar();
}
