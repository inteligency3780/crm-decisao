/**
 * Decisão CRM — API Client
 * Handles auth (SHA-256 HMAC) and all backend communication
 */

const DC_API = {
  BASE_URL: 'https://eeiolyzdvjsipopcasgv.supabase.co/functions/v1',
  SECRET: 'f0dd999c2f0d2b68aa2b2351018521612af37e91f190f2157f0b7fa9a69ce4fa',
  SUPABASE_URL: 'https://eeiolyzdvjsipopcasgv.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlaW9seXpkdmpzaXBvcGNhc2d2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2Mzg0NTEsImV4cCI6MjA4ODIxNDQ1MX0.CwyMy7gg7TCD1WXuc_3rrFBlqoCkW1s8GcYQ1xM0mtQ',

  // Current member (set after login/identification)
  memberId: null,
  memberName: null,
  memberCargo: null,

  // ==========================================
  // AUTH — SHA-256 header generation
  // ==========================================
  async generateAuth() {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const data = this.SECRET + ':' + timestamp;
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return { hash, timestamp };
  },

  async getHeaders() {
    const { hash, timestamp } = await this.generateAuth();
    return {
      'Content-Type': 'application/json',
      'X-Decisao-Auth': hash,
      'X-Decisao-Timestamp': timestamp,
    };
  },

  // ==========================================
  // HTTP helpers
  // ==========================================
  async get(path, params = {}) {
    const headers = await this.getHeaders();
    const query = new URLSearchParams(params).toString();
    const url = `${this.BASE_URL}${path}${query ? '?' + query : ''}`;
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) {
        const err = await res.text();
        console.error(`[DC API] GET ${path} failed:`, res.status, err);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.error(`[DC API] GET ${path} error:`, e);
      return null;
    }
  },

  async post(path, body = {}) {
    const headers = await this.getHeaders();
    try {
      const res = await fetch(`${this.BASE_URL}${path}`, {
        method: 'POST', headers, body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.text();
        console.error(`[DC API] POST ${path} failed:`, res.status, err);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.error(`[DC API] POST ${path} error:`, e);
      return null;
    }
  },

  async patch(path, body = {}) {
    const headers = await this.getHeaders();
    try {
      const res = await fetch(`${this.BASE_URL}${path}`, {
        method: 'PATCH', headers, body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.text();
        console.error(`[DC API] PATCH ${path} failed:`, res.status, err);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.error(`[DC API] PATCH ${path} error:`, e);
      return null;
    }
  },

  async del(path, body = null) {
    const headers = await this.getHeaders();
    const opts = { method: 'DELETE', headers };
    if (body) opts.body = JSON.stringify(body);
    try {
      const res = await fetch(`${this.BASE_URL}${path}`, opts);
      if (!res.ok) {
        const err = await res.text();
        console.error(`[DC API] DELETE ${path} failed:`, res.status, err);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.error(`[DC API] DELETE ${path} error:`, e);
      return null;
    }
  },

  // ==========================================
  // DOMAIN METHODS
  // ==========================================

  // --- Dashboard ---
  async getDashboardStats() {
    return await this.get('/api-chat-sync/stats');
  },

  async getSalesDaily(month) {
    return await this.get('/api-chat-sync/sales-daily', { month });
  },

  // --- Chat Sync ---
  async syncChatSnapshot(contactsData, totalConversations, activeToday) {
    return await this.post('/api-chat-sync', {
      member_id: this.memberId,
      contacts_data: contactsData,
      total_conversations: totalConversations,
      active_today: activeToday,
    });
  },

  // --- Presence ---
  async sendHeartbeat(currentChatJid = null) {
    return await this.post('/api-presence/heartbeat', {
      member_id: this.memberId,
      current_chat_jid: currentChatJid,
    });
  },

  async goOffline() {
    return await this.post('/api-presence/offline', {
      member_id: this.memberId,
    });
  },

  async getOnlineMembers() {
    return await this.get('/api-presence');
  },

  // --- Contacts ---
  async getContacts(params = {}) {
    return await this.get('/api-contacts', params);
  },

  async getContact(jid) {
    return await this.get(`/api-contacts/${encodeURIComponent(jid)}`);
  },

  async createContact(data) {
    return await this.post('/api-contacts', data);
  },

  async updateContact(jid, data) {
    return await this.patch(`/api-contacts/${encodeURIComponent(jid)}`, data);
  },

  // --- Funnel ---
  async getFunnelColumns() {
    return await this.get('/api-funnel/columns');
  },

  async getFunnelCards() {
    return await this.get('/api-funnel/cards');
  },

  async moveFunnelCard(contactId, toColumnId) {
    return await this.patch(`/api-funnel/cards/${contactId}/move`, {
      to_column_id: toColumnId,
      moved_by: this.memberId,
    });
  },

  async createFunnelColumn(data) {
    return await this.post('/api-funnel/columns', data);
  },

  async updateFunnelColumn(id, data) {
    return await this.patch(`/api-funnel/columns/${id}`, data);
  },

  // --- Quick Replies ---
  async getQuickReplies(cargo = null) {
    const params = {};
    if (cargo) params.cargo = cargo;
    return await this.get('/api-quick-replies', params);
  },

  async createQuickReply(data) {
    return await this.post('/api-quick-replies', data);
  },

  async updateQuickReply(id, data) {
    return await this.patch(`/api-quick-replies/${id}`, data);
  },

  async deleteQuickReply(id) {
    return await this.del(`/api-quick-replies/${id}`);
  },

  // --- Scheduled Messages ---
  async scheduleMessage(data) {
    return await this.post('/api-scheduled-messages', {
      ...data,
      created_by: this.memberId,
    });
  },

  async getReadyMessages() {
    return await this.get('/api-scheduled-messages', {
      status: 'ready',
      member_id: this.memberId,
    });
  },

  async markMessageSent(id) {
    return await this.patch(`/api-scheduled-messages/${id}`, {
      status: 'sent',
      sent_at: new Date().toISOString(),
    });
  },

  // --- Follow-ups ---
  async getFollowups(params = {}) {
    return await this.get('/api-followups', params);
  },

  async createFollowup(data) {
    return await this.post('/api-followups', {
      ...data,
      created_by: this.memberId,
    });
  },

  async updateFollowup(id, data) {
    return await this.patch(`/api-followups/${id}`, data);
  },

  async deleteFollowup(id) {
    return await this.del(`/api-followups/${id}`);
  },

  // --- Messages ---
  async logMessage(data) {
    return await this.post('/api-messages', {
      ...data,
      sent_by: this.memberId,
    });
  },

  async getMessageHistory(contactJid, limit = 50) {
    return await this.get('/api-messages', { contact_jid: contactJid, limit });
  },

  // --- Members ---
  async getMembers(admin = false) {
    return await this.get('/api-members', admin ? { admin: 'true' } : {});
  },

  async updateMember(id, data) {
    return await this.patch(`/api-members/${id}`, data);
  },

  // --- Notifications ---
  async getNotifications() {
    return await this.get('/api-notifications', { member_id: this.memberId });
  },

  async markNotificationRead(id) {
    return await this.patch(`/api-notifications/${id}/read`);
  },

  async markAllNotificationsRead() {
    return await this.patch('/api-notifications/read-all', { member_id: this.memberId });
  },

  // --- Activity Log ---
  async getActivityLog(params = {}) {
    return await this.get('/api-activity-log', params);
  },

  // --- Import ---
  async importContacts(rows) {
    return await this.post('/api-import/contacts', { rows, batch_size: 100 });
  },

  async importMessages(rows) {
    return await this.post('/api-import/messages', { rows });
  },
};

// Make available globally
window.DC_API = DC_API;
