/**
 * Mini Checkout Quality — Shared Utilities
 * Toast system, API helpers, sidebar, user identification & common functions
 */

const API = '';

// ─── User Identification ───

/**
 * Obtém o nome do usuário do localStorage.
 * Se não existir, solicita ao usuário que se identifique.
 * @returns {string} Nome do usuário
 */
function getUsuario() {
    return localStorage.getItem('mcq_usuario') || 'Anônimo';
}

/**
 * Define o nome do usuário no localStorage.
 * @param {string} nome - Nome do usuário
 */
function setUsuario(nome) {
    localStorage.setItem('mcq_usuario', nome.trim());
}

/**
 * Solicita identificação do usuário se não houver nome salvo.
 * Exibe um prompt estilizado na primeira visita.
 */
function checkUserIdentity() {
    const usuario = localStorage.getItem('mcq_usuario');
    if (!usuario) {
        // Mostra modal de identificação
        showUserModal();
    }
}

/**
 * Cria e exibe o modal de identificação do usuário.
 */
function showUserModal() {
    // Evita duplicar modal
    if (document.getElementById('userIdentityModal')) return;

    const overlay = document.createElement('div');
    overlay.id = 'userIdentityModal';
    overlay.style.cssText = `
        position:fixed; inset:0; background:rgba(0,0,0,0.7);
        backdrop-filter:blur(10px); z-index:10000;
        display:flex; align-items:center; justify-content:center;
        padding:2rem; animation:fadeIn 0.3s ease;
    `;

    overlay.innerHTML = `
        <div style="
            background:#111827; border:1px solid rgba(148,163,184,0.08);
            border-radius:20px; padding:2.5rem; max-width:420px; width:100%;
            box-shadow:0 16px 48px rgba(0,0,0,0.4); text-align:center;
        ">
            <div style="font-size:3rem; margin-bottom:1rem;">👤</div>
            <h2 style="
                font-size:1.3rem; font-weight:800; color:#f8fafc;
                margin-bottom:0.5rem; letter-spacing:-0.5px;
            ">Identificação do Usuário</h2>
            <p style="
                font-size:0.88rem; color:#64748b; margin-bottom:1.5rem;
                line-height:1.5;
            ">
                Informe seu nome para registrar suas ações no sistema.
                Todas as operações serão associadas ao seu nome nos logs.
            </p>
            <input id="userNameInput" type="text" placeholder="Digite seu nome..."
                style="
                    width:100%; padding:0.8rem 1.2rem;
                    background:rgba(15,20,35,0.9); border:1px solid rgba(148,163,184,0.08);
                    border-radius:10px; color:#f1f5f9; font-size:0.95rem;
                    font-family:'Inter',system-ui,sans-serif; outline:none;
                    margin-bottom:1rem; transition:all 0.3s;
                "
                onfocus="this.style.borderColor='rgba(99,102,241,0.5)'; this.style.boxShadow='0 0 0 3px rgba(99,102,241,0.1)';"
                onblur="this.style.borderColor='rgba(148,163,184,0.08)'; this.style.boxShadow='none';"
            >
            <button id="userNameSubmit" style="
                width:100%; padding:0.8rem;
                background:linear-gradient(135deg,#6366f1,#a855f7);
                border:none; border-radius:10px; color:#fff;
                font-size:0.9rem; font-weight:700;
                font-family:'Inter',system-ui,sans-serif; cursor:pointer;
                box-shadow:0 4px 16px rgba(99,102,241,0.25);
                transition:all 0.3s;
            " onmouseover="this.style.boxShadow='0 8px 24px rgba(99,102,241,0.35)'; this.style.transform='translateY(-1px)';"
               onmouseout="this.style.boxShadow='0 4px 16px rgba(99,102,241,0.25)'; this.style.transform='none';">
                ✅ Confirmar
            </button>
            <p style="font-size:0.72rem; color:#475569; margin-top:1rem;">
                Você pode alterar seu nome a qualquer momento na sidebar.
            </p>
        </div>
    `;

    document.body.appendChild(overlay);

    // Foco automático no input
    setTimeout(() => {
        const input = document.getElementById('userNameInput');
        if (input) input.focus();
    }, 100);

    // Submit via botão
    document.getElementById('userNameSubmit').addEventListener('click', () => {
        submitUserName();
    });

    // Submit via Enter
    document.getElementById('userNameInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitUserName();
    });

    function submitUserName() {
        const input = document.getElementById('userNameInput');
        const nome = input.value.trim();
        if (nome.length < 2) {
            input.style.borderColor = 'rgba(244,63,94,0.5)';
            input.style.boxShadow = '0 0 0 3px rgba(244,63,94,0.1)';
            input.placeholder = 'Nome deve ter pelo menos 2 caracteres...';
            return;
        }
        setUsuario(nome);
        overlay.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => overlay.remove(), 200);
        showToast(`Bem-vindo, ${nome}! 👋`, 'success');
        updateUserDisplay();
    }
}

/**
 * Atualiza o display do nome do usuário na sidebar.
 */
function updateUserDisplay() {
    const el = document.getElementById('currentUserName');
    if (el) el.textContent = getUsuario();
}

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

/**
 * Faz uma requisição à API incluindo automaticamente o header X-Usuario
 * para identificação do usuário nos logs.
 */
async function apiFetch(url, options = {}) {
    const usuario = getUsuario();
    const headers = {
        'Content-Type': 'application/json',
        'X-Usuario': usuario,
        ...(options.headers || {}),
    };

    const res = await fetch(`${API}${url}`, {
        ...options,
        headers,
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

    // Setup user name click to change
    const userBtn = document.getElementById('changeUserBtn');
    if (userBtn) {
        userBtn.addEventListener('click', () => {
            showUserModal();
        });
    }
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
        { id: 'logs', icon: '📋', label: 'Logs da API', href: '/logs.html' },
    ];

    const usuario = getUsuario();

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
        <div id="changeUserBtn" style="
            display:flex; align-items:center; gap:0.6rem;
            padding:0.7rem 0.75rem; margin-bottom:0.75rem;
            background:rgba(99,102,241,0.06); border:1px solid rgba(99,102,241,0.1);
            border-radius:10px; cursor:pointer;
            transition:all 0.3s cubic-bezier(0.4,0,0.2,1);
        " onmouseover="this.style.background='rgba(99,102,241,0.12)'; this.style.borderColor='rgba(99,102,241,0.25)';"
           onmouseout="this.style.background='rgba(99,102,241,0.06)'; this.style.borderColor='rgba(99,102,241,0.1)';">
            <div style="
                width:32px; height:32px; border-radius:8px;
                background:linear-gradient(135deg,#6366f1,#a855f7);
                display:flex; align-items:center; justify-content:center;
                font-size:0.9rem; flex-shrink:0;
            ">👤</div>
            <div style="overflow:hidden;">
                <div id="currentUserName" style="
                    font-size:0.82rem; font-weight:600; color:#f1f5f9;
                    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
                ">${usuario}</div>
                <div style="font-size:0.65rem; color:#64748b;">Clique para alterar</div>
            </div>
        </div>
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

    // Add fadeOut keyframe for modal
    if (!document.getElementById('dynamicKeyframes')) {
        const style = document.createElement('style');
        style.id = 'dynamicKeyframes';
        style.textContent = `@keyframes fadeOut { from { opacity:1; } to { opacity:0; } }`;
        document.head.appendChild(style);
    }

    initSidebar();
    checkUserIdentity();
}
