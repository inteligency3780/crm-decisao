/**
 * Decisão CRM — Content Script (Main UI)
 * Injects sidebar, renders panels with live data from Lovable backend
 */

(function () {
  'use strict';

  console.log('[Decisão CRM] Content script loaded');

  // ==========================================
  // SVG ICONS
  // ==========================================
  const I = {
    dashboard:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    whatsapp:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    funnel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    followup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    notifications:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    members:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    admin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
    calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    message:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    loader:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="dc-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
  };

  const NAV_ITEMS = [
    { id:'dashboard', label:'Dashboard', icon:'dashboard', section:'nav' },
    { id:'whatsapp', label:'WhatsApp', icon:'whatsapp', section:'nav' },
    { id:'funnel', label:'Funil', icon:'funnel', section:'nav' },
    { id:'followup', label:'Follow-Up', icon:'followup', section:'nav' },
    { id:'notifications', label:'Notificações', icon:'notifications', section:'nav', badge: null },
    { id:'members', label:'Membros', icon:'members', section:'nav' },
    { id:'admin', label:'Administrador', icon:'admin', section:'admin' },
  ];

  let currentTab = 'whatsapp';
  const SW = 220;

  // Helper: loading placeholder
  const LOADING = `<div class="dc-empty-state"><div style="width:24px;height:24px;animation:dc-spin 1s linear infinite;">${I.loader}</div><p style="margin-top:12px;">Carregando...</p></div>`;

  // Helper: format date
  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'});
  }

  // ==========================================
  // PANEL RENDERERS — Live data from API
  // ==========================================

  async function renderDashboard() {
    // Get live stats + local observer stats
    const apiStats = await DC_API.getDashboardStats();
    const localStats = DC_OBSERVER.getStats();

    const stats = apiStats || {};
    const totalConv = localStats.totalConversations || stats.total_conversations || 0;
    const activeToday = localStats.activeToday || stats.active_today || 0;
    const salesToday = stats.vendas_hoje || 0;
    const teamOnline = stats.time_online || 0;

    // Get sales chart data
    const now = new Date();
    const month = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
    const salesData = await DC_API.getSalesDaily(month) || [];

    const maxSale = Math.max(1, ...salesData.map(s => s.count || 0));

    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Dashboard</div><div class="dc-panel-subtitle">Bem-vindo ao painel de controle da Autoescola Decisão</div></div>
      </div>
      <div class="dc-panel-body">
        <div class="dc-stats-grid">
          <div class="dc-stat-card dc-animate-in">
            <div class="dc-stat-icon green">${I.message}</div>
            <div class="dc-stat-label">Total de Conversas</div>
            <div class="dc-stat-value">${totalConv}</div>
            <div class="dc-stat-change" style="color:var(--dc-text-muted);">Conversas no WhatsApp</div>
          </div>
          <div class="dc-stat-card dc-animate-in">
            <div class="dc-stat-icon blue">${I.chart}</div>
            <div class="dc-stat-label">Conversas Ativas Hoje</div>
            <div class="dc-stat-value">${activeToday}</div>
            <div class="dc-stat-change" style="color:var(--dc-text-muted);">Com movimentação hoje</div>
          </div>
          <div class="dc-stat-card dc-animate-in">
            <div class="dc-stat-icon purple">${I.funnel}</div>
            <div class="dc-stat-label">Vendas Hoje</div>
            <div class="dc-stat-value">${salesToday}</div>
            <div class="dc-stat-change" style="color:var(--dc-text-muted);">Baseado na aba CRM mapeada</div>
          </div>
          <div class="dc-stat-card dc-animate-in">
            <div class="dc-stat-icon orange">${I.users}</div>
            <div class="dc-stat-label">Time Online</div>
            <div class="dc-stat-value">${teamOnline}</div>
            <div class="dc-stat-change" style="color:var(--dc-text-muted);">Membros ativos agora</div>
          </div>
        </div>
        <div class="dc-stat-card dc-animate-in">
          <div class="dc-stat-label" style="margin-bottom:16px;">Desempenho — Vendas ${now.toLocaleDateString('pt-BR', {month:'long', year:'numeric'})}</div>
          <div style="display:flex;align-items:end;gap:4px;height:120px;padding-top:8px;">
            ${salesData.length > 0 ? salesData.map(s => {
              const h = Math.max(4, (s.count / maxSale) * 100);
              const d = new Date(s.date).getDate();
              return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
                <span style="font-size:9px;color:var(--dc-text-muted);">${s.count||0}</span>
                <div style="width:100%;max-width:24px;height:${h}%;background:var(--dc-green);border-radius:3px;min-height:4px;"></div>
                <span style="font-size:9px;color:var(--dc-text-muted);">${d}</span>
              </div>`;
            }).join('') : '<div class="dc-empty-state" style="padding:20px;"><p>Sem dados de vendas ainda</p></div>'}
          </div>
        </div>
      </div>`;
  }

  async function renderFunnel() {
    const columns = await DC_API.getFunnelColumns() || [];
    const cards = await DC_API.getFunnelCards() || [];

    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Funil de Vendas</div><div class="dc-panel-subtitle">Kanban de gestão de leads</div></div>
        <button class="dc-btn dc-btn-primary" onclick="document.dispatchEvent(new CustomEvent('dc-add-lead'))">${I.plus} Novo Lead</button>
      </div>
      <div class="dc-panel-body">
        <div class="dc-kanban">
          ${columns.map(col => {
            const colCards = cards.filter(c => c.funnel_column_id === col.id);
            return `
              <div class="dc-kanban-col dc-animate-in">
                <div class="dc-kanban-col-header">
                  <div class="dc-kanban-col-dot" style="background:${col.color||'#4c8bf5'};"></div>
                  <div class="dc-kanban-col-title">${col.title}</div>
                  <div class="dc-kanban-col-count">${colCards.length}</div>
                  ${col.is_sale_column ? '<span style="font-size:10px;color:var(--dc-green);" title="Coluna de venda">📊</span>' : ''}
                </div>
                <div class="dc-kanban-col-body">
                  ${colCards.length === 0 ? '<div style="padding:16px;text-align:center;color:var(--dc-text-muted);font-size:12px;">Nenhum lead</div>' : ''}
                  ${colCards.map(card => `
                    <div class="dc-kanban-card" data-contact-id="${card.id}" data-column-id="${col.id}">
                      <div class="dc-kanban-card-name">${card.name || card.phone || 'Sem nome'}</div>
                      <div class="dc-kanban-card-phone">${card.phone || ''}</div>
                      ${card.categoria && card.categoria !== 'GERAL' ? `<span class="dc-kanban-card-tag" style="background:var(--dc-blue-dim);color:var(--dc-blue);">${card.categoria}</span>` : ''}
                      ${(card.tags||[]).map(t => `<span class="dc-kanban-card-tag" style="background:var(--dc-purple-dim);color:var(--dc-purple);">${t}</span>`).join('')}
                    </div>
                  `).join('')}
                </div>
              </div>`;
          }).join('')}
          ${columns.length === 0 ? '<div class="dc-empty-state"><p>Nenhuma coluna criada. Configure o funil.</p></div>' : ''}
        </div>
      </div>`;
  }

  async function renderFollowUp() {
    const sl = {pending:'Pendente',confirmed:'Confirmado',not_confirmed:'Não Confirmado',sent:'Enviado',cancelled:'Cancelado'};
    const sc = {pending:'pending',confirmed:'done',not_confirmed:'cancelled',sent:'done',cancelled:'cancelled'};
    const items = await DC_API.getFollowups({status:'pending'}) || [];
    const all = await DC_API.getFollowups({}) || [];

    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Follow-Up</div><div class="dc-panel-subtitle">Lembretes e retornos agendados</div></div>
        <button class="dc-btn dc-btn-primary">${I.plus} Novo Follow-Up</button>
      </div>
      <div class="dc-panel-body">
        <div class="dc-tabs" style="padding:0;margin-bottom:16px;">
          <div class="dc-tab active" data-filter="all">Todos (${all.length})</div>
          <div class="dc-tab" data-filter="pending">Pendentes (${items.length})</div>
          <div class="dc-tab" data-filter="confirmed">Confirmados</div>
          <div class="dc-tab" data-filter="cancelled">Cancelados</div>
        </div>
        <div class="dc-table-wrapper dc-animate-in">
          ${all.length === 0 ? '<div class="dc-empty-state" style="padding:40px;"><p>Nenhum follow-up cadastrado</p></div>' : `
          <table class="dc-table"><thead><tr><th>Contato</th><th>Tipo</th><th>Data/Hora</th><th>Mensagem</th><th>Status</th></tr></thead>
          <tbody>${all.map(f=>`<tr>
            <td style="font-weight:600;">${f.contact_name||f.contact_jid}</td>
            <td>${f.type==='call'?'Ligação':f.type==='message'?'Mensagem':'Visita'}</td>
            <td>${fmtDate(f.scheduled_at)}</td>
            <td style="color:var(--dc-text-secondary);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${f.message_text||'—'}</td>
            <td><span class="dc-badge ${sc[f.status]||'pending'}">${sl[f.status]||f.status}</span></td>
          </tr>`).join('')}</tbody></table>`}
        </div>
      </div>`;
  }

  async function renderNotifications() {
    const notifs = await DC_API.getNotifications() || [];
    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Notificações</div><div class="dc-panel-subtitle">${notifs.length} notificações</div></div>
        <button class="dc-btn dc-btn-ghost" onclick="DC_API.markAllNotificationsRead().then(()=>switchTab('notifications'))">Marcar todas como lidas</button>
      </div>
      <div class="dc-panel-body">
        <div class="dc-table-wrapper dc-animate-in">
          ${notifs.length === 0 ? '<div class="dc-empty-state" style="padding:40px;"><p>Nenhuma notificação</p></div>' : notifs.map(n=>`
            <div class="dc-notif-item ${n.is_read?'':'unread'}">
              <div class="dc-notif-dot" style="background:var(--dc-${n.type==='warning'?'orange':n.type==='sale'?'green':n.type==='followup'?'blue':'purple'}-dim);">
                <span style="width:16px;height:16px;color:var(--dc-${n.type==='warning'?'orange':n.type==='sale'?'green':'blue'});display:flex;">${I.notifications}</span>
              </div>
              <div style="flex:1;">
                <div class="dc-notif-text"><b>${n.title}</b> — ${n.body}</div>
                <div class="dc-notif-time">${fmtDate(n.created_at)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  async function renderMembers() {
    const isAdmin = DC_API.memberCargo === 'ADMIN';
    const members = await DC_API.getMembers(isAdmin) || [];
    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Membros</div><div class="dc-panel-subtitle">${members.length} membros</div></div>
      </div>
      <div class="dc-panel-body">
        <div class="dc-search" style="margin-bottom:16px;max-width:320px;">${I.search}<input type="text" placeholder="Buscar membro..."></div>
        <div class="dc-table-wrapper dc-animate-in">
          ${members.map(m=>`
            <div class="dc-member-row">
              <div class="dc-member-avatar">${(m.name||'?').substring(0,2).toUpperCase()}</div>
              <div class="dc-member-info"><div class="dc-member-name">${m.name}</div><div class="dc-member-email">${m.email}</div></div>
              <div class="dc-member-role">${m.cargo||'Sem cargo'}</div>
              ${isAdmin && !m.approved ? `<button class="dc-btn dc-btn-primary" style="padding:5px 12px;font-size:11px;" onclick="DC_API.updateMember('${m.id}',{approved:true}).then(()=>switchTab('members'))">Aprovar</button>` : ''}
              ${isAdmin ? `<span style="font-size:10px;color:var(--dc-text-muted);">${m.approved?'✅':'⏳'}</span>` : ''}
            </div>
          `).join('')}
        </div>
        ${isAdmin ? `
        <div style="margin-top:24px;">
          <div class="dc-panel-title" style="font-size:16px;margin-bottom:12px;">Log de Atividades</div>
          <div class="dc-table-wrapper" id="dc-activity-log"><div class="dc-empty-state" style="padding:20px;"><p>Carregando...</p></div></div>
        </div>` : ''}
      </div>`;
  }

  async function renderAdmin() {
    const replies = await DC_API.getQuickReplies() || [];
    const groups = {};
    replies.forEach(r => {
      if (!groups[r.cargo]) groups[r.cargo] = [];
      groups[r.cargo].push(r);
    });
    const cargoColors = {COMERCIAL:'var(--dc-purple)',FINANCEIRO:'var(--dc-blue)',TEORICO:'var(--dc-orange)',PRATICO:'var(--dc-green)'};

    return `
      <div class="dc-panel-header">
        <div><div class="dc-panel-title">Administrador</div><div class="dc-panel-subtitle">Mensagens rápidas e configurações</div></div>
      </div>
      <div class="dc-panel-body">
        <div style="display:flex;gap:10px;margin-bottom:24px;">
          <button class="dc-btn dc-btn-primary">${I.plus} Nova Msg Rápida</button>
          <button class="dc-btn dc-btn-ghost">Importar CSV</button>
          <button class="dc-btn dc-btn-ghost">Exportar .docx</button>
        </div>
        ${Object.entries(groups).map(([cargo, items]) => `
          <div class="dc-template-group dc-animate-in">
            <div class="dc-template-group-title">
              <span style="width:8px;height:8px;border-radius:50%;background:${cargoColors[cargo]||'var(--dc-text-muted)'};display:inline-block;"></span>
              ${cargo} (${items.length})
            </div>
            ${items.map(t=>`
              <div class="dc-template-item">
                <div style="flex:1;">
                  <div class="dc-template-name"><span style="color:var(--dc-green);font-family:monospace;font-size:12px;">${t.command}</span> — ${t.label}</div>
                  <div style="font-size:11px;color:var(--dc-text-muted);margin-top:4px;max-width:500px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.text}</div>
                </div>
                <div class="dc-template-actions">
                  <button title="Editar">${I.edit}</button>
                  <button title="Excluir" onclick="DC_API.deleteQuickReply('${t.id}').then(()=>switchTab('admin'))">${I.trash}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}
        ${replies.length === 0 ? '<div class="dc-empty-state"><p>Nenhuma mensagem rápida cadastrada</p></div>' : ''}
      </div>`;
  }

  const panelRenderers = {
    dashboard: renderDashboard,
    funnel: renderFunnel,
    followup: renderFollowUp,
    notifications: renderNotifications,
    members: renderMembers,
    admin: renderAdmin,
  };

  // ==========================================
  // SIDEBAR + NAV
  // ==========================================

  function buildSidebar() {
    const sidebar = document.createElement('div');
    sidebar.id = 'dc-sidebar';
    const navItems = NAV_ITEMS.filter(i => i.section === 'nav');
    const adminItems = NAV_ITEMS.filter(i => i.section === 'admin');

    sidebar.innerHTML = `
      <div class="dc-logo"><div class="dc-logo-icon">D</div><div class="dc-logo-text">Decisão</div></div>
      <div class="dc-nav">
        <div class="dc-section-label">// Navegação</div>
        ${navItems.map(item => `
          <div class="dc-nav-item ${item.id===currentTab?'active':''}" data-tab="${item.id}">
            <div class="dc-nav-icon">${I[item.icon]}</div><span>${item.label}</span>
            ${item.badge ? `<span class="dc-nav-badge">${item.badge}</span>` : ''}
          </div>`).join('')}
        <div class="dc-section-label" style="margin-top:8px;">// Admin</div>
        ${adminItems.map(item => `
          <div class="dc-nav-item ${item.id===currentTab?'active':''}" data-tab="${item.id}">
            <div class="dc-nav-icon">${I[item.icon]}</div><span>${item.label}</span>
          </div>`).join('')}
      </div>
      <div class="dc-sidebar-bottom">
        <div class="dc-nav-item dc-logout"><div class="dc-nav-icon">${I.logout}</div><span>Sair</span></div>
      </div>`;
    return sidebar;
  }

  // ==========================================
  // TAB SWITCHING
  // ==========================================

  window.switchTab = async function(tabId) {
    currentTab = tabId;
    document.querySelectorAll('#dc-sidebar .dc-nav-item[data-tab]').forEach(el => {
      el.classList.toggle('active', el.dataset.tab === tabId);
    });

    const waApp = document.getElementById('app');
    const mainContent = document.getElementById('dc-main-content');

    if (tabId === 'whatsapp') {
      if (waApp) waApp.style.display = '';
      if (mainContent) mainContent.style.display = 'none';
    } else {
      if (waApp) waApp.style.display = 'none';
      if (mainContent) {
        mainContent.style.display = 'block';
        mainContent.innerHTML = LOADING;
        const renderer = panelRenderers[tabId];
        if (renderer) {
          try {
            mainContent.innerHTML = await renderer();
          } catch (e) {
            console.error('[Decisão CRM] Render error:', e);
            mainContent.innerHTML = `<div class="dc-empty-state"><p>Erro ao carregar: ${e.message}</p></div>`;
          }
        }
      }
    }
  };

  // ==========================================
  // PRESENCE HEARTBEAT
  // ==========================================

  function startHeartbeat() {
    if (!DC_API.memberId) return;
    DC_API.sendHeartbeat(DC_OBSERVER.currentChatJid);
    setInterval(() => {
      DC_API.sendHeartbeat(DC_OBSERVER.currentChatJid);
    }, 60000);

    // Go offline on tab close
    window.addEventListener('beforeunload', () => {
      DC_API.goOffline();
    });
  }

  // ==========================================
  // NOTIFICATION BADGE UPDATER
  // ==========================================

  async function updateNotificationBadge() {
    const notifs = await DC_API.getNotifications();
    if (!notifs) return;
    const unread = notifs.filter(n => !n.is_read).length;
    const badge = document.querySelector('#dc-sidebar .dc-nav-item[data-tab="notifications"] .dc-nav-badge');
    if (badge) {
      badge.textContent = unread || '';
      badge.style.display = unread > 0 ? '' : 'none';
    }
  }

  // ==========================================
  // SCHEDULED MESSAGES CHECKER
  // ==========================================

  function startScheduledMessageChecker() {
    setInterval(async () => {
      if (!DC_API.memberId) return;
      const msgs = await DC_API.getReadyMessages();
      if (!msgs || msgs.length === 0) return;
      // For now, just log — actual WA sending will be built next
      console.log('[Decisão CRM] Ready messages to send:', msgs.length);
      // TODO: open chat, inject text, send
    }, 30000);
  }

  // ==========================================
  // INIT
  // ==========================================

  function init() {
    if (document.getElementById('dc-sidebar')) return;
    const waApp = document.getElementById('app');
    if (!waApp) { setTimeout(init, 1000); return; }

    console.log('[Decisão CRM] Initializing with live backend...');

    // Set default member (Rodrigo Amaral admin)
    // TODO: replace with actual login flow
    DC_API.memberId = null; // Will be set after we query
    DC_API.memberName = 'Rodrigo Amaral';
    DC_API.memberCargo = 'ADMIN';

    // Fetch member ID from backend
    DC_API.get('/api-members').then(members => {
      if (members && members.length > 0) {
        const admin = members.find(m => m.cargo === 'ADMIN') || members[0];
        DC_API.memberId = admin.id;
        DC_API.memberName = admin.name;
        DC_API.memberCargo = admin.cargo;
        console.log('[Decisão CRM] Member identified:', admin.name, admin.id);

        // Start services that need member ID
        startHeartbeat();
        startScheduledMessageChecker();
        updateNotificationBadge();
        setInterval(updateNotificationBadge, 60000);
      }
    });

    // Push WA Web right
    waApp.style.position = 'fixed';
    waApp.style.left = SW + 'px';
    waApp.style.top = '0';
    waApp.style.right = '0';
    waApp.style.bottom = '0';
    waApp.style.width = 'calc(100vw - ' + SW + 'px)';
    waApp.style.height = '100vh';
    waApp.style.zIndex = '1';

    // Inject sidebar
    document.body.appendChild(buildSidebar());

    // Create main content area
    const mc = document.createElement('div');
    mc.id = 'dc-main-content';
    mc.style.cssText = `position:fixed;left:${SW}px;top:0;right:0;bottom:0;background:#0f1117;z-index:2;overflow-y:auto;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif;display:none;`;
    document.body.appendChild(mc);

    // Attach nav clicks
    document.querySelectorAll('#dc-sidebar .dc-nav-item[data-tab]').forEach(item => {
      item.addEventListener('click', () => switchTab(item.dataset.tab));
    });

    // Start on WhatsApp tab
    switchTab('whatsapp');

    // Initialize WhatsApp observer
    DC_OBSERVER.init();

    // Watch for WA style resets
    new MutationObserver(() => {
      if (currentTab === 'whatsapp' && waApp.style.left !== SW + 'px') {
        waApp.style.left = SW + 'px';
        waApp.style.width = 'calc(100vw - ' + SW + 'px)';
      }
    }).observe(waApp, { attributes: true, attributeFilter: ['style'] });

    console.log('[Decisão CRM] ✅ Ready with live backend!');
  }

  // Boot
  let rc = 0;
  function boot() {
    if (document.getElementById('dc-sidebar')) return;
    if (document.getElementById('app')) { init(); }
    else if (++rc < 30) { setTimeout(boot, 1000); }
  }
  boot();
  new MutationObserver(() => {
    if (document.getElementById('app') && !document.getElementById('dc-sidebar')) init();
  }).observe(document.body || document.documentElement, { childList: true, subtree: true });

})();
