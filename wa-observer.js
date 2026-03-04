/**
 * Decisão CRM — WhatsApp Web DOM Observer
 * Reactive conversation tracking via MutationObserver
 */

const DC_OBSERVER = {
  // Source of truth: unique contacts seen today
  contactsToday: new Map(), // key=phone, value={ firstSeen, lastActivity }
  allContacts: new Map(),    // key=phone, value={ name, lastMsg, timestamp }
  totalConversations: 0,

  // Debounce/throttle for backend sync
  _syncDirty: false,
  _syncDebounceTimer: null,
  _lastSyncTime: 0,
  SYNC_DEBOUNCE_MS: 3000,
  SYNC_THROTTLE_MS: 30000,

  // Track current open chat
  currentChatJid: null,

  // ==========================================
  // DOM SELECTORS (WhatsApp Web 2026)
  // WA Web uses dynamic class names — we use structural selectors
  // ==========================================

  /**
   * Get the chat list container (left panel with conversations)
   */
  getChatListContainer() {
    // WA Web renders chat list inside a div with role="listitem" parents
    // The scrollable container is typically: #pane-side
    return document.getElementById('pane-side')
      || document.querySelector('[data-tab="3"]')
      || document.querySelector('[aria-label*="Chat list"]')
      || document.querySelector('[aria-label*="Lista de conversas"]');
  },

  /**
   * Get all chat row elements currently in DOM
   */
  getChatRows() {
    const container = this.getChatListContainer();
    if (!container) return [];
    // Each chat is a div with role="listitem" or a direct child row
    const rows = container.querySelectorAll('[role="listitem"], [role="row"], [data-id]');
    if (rows.length > 0) return Array.from(rows);
    // Fallback: direct children that look like chat items
    return Array.from(container.querySelectorAll(':scope > div > div'));
  },

  /**
   * Extract contact info from a chat row element
   */
  extractContactFromRow(row) {
    if (!row) return null;

    // Find the title/name span — WA uses title attribute on the name element
    const nameEl = row.querySelector('[title]') || row.querySelector('span[dir="auto"]');
    if (!nameEl) return null;

    const name = nameEl.getAttribute('title') || nameEl.textContent || '';
    if (!name || name.length < 2) return null;

    // Phone: could be the name itself (if not saved) or in a secondary span
    // WA shows phone as name if contact isn't saved
    const phone = name.match(/^\+?\d[\d\s-]{7,}$/) ? name.replace(/[\s-]/g, '') : null;

    // Timestamp: usually the last span in the header area with time format
    const allSpans = row.querySelectorAll('span');
    let timestamp = '';
    for (const span of allSpans) {
      const text = span.textContent.trim();
      if (/^\d{1,2}:\d{2}$/.test(text) || /^(ontem|yesterday|hoje|today)/i.test(text) || /^\d{1,2}\/\d{1,2}/.test(text)) {
        timestamp = text;
        break;
      }
    }

    // Unread badge
    const badge = row.querySelector('[aria-label*="unread"], [aria-label*="não lida"], span.aumms1qt, span[data-icon="unread-count"]');
    const unreadText = badge ? badge.textContent.trim() : '0';
    const unread = parseInt(unreadText) || 0;

    // Last message preview
    const msgPreview = row.querySelector('span[title]:nth-of-type(2), span.matched-text, [class*="last-msg"]');
    const lastMsg = msgPreview ? msgPreview.textContent.trim() : '';

    // data-id attribute if available (this is the JID)
    const dataId = row.getAttribute('data-id') || '';

    return {
      name: name,
      phone: phone || name, // use name as identifier if phone not detectable
      jid: dataId || (phone ? phone + '@s.whatsapp.net' : name),
      timestamp: timestamp,
      unread: unread,
      lastMsg: lastMsg,
      isToday: this.isTimestampToday(timestamp),
    };
  },

  /**
   * Determine if a timestamp string represents "today"
   */
  isTimestampToday(ts) {
    if (!ts) return false;
    ts = ts.toLowerCase().trim();
    // Direct "today" / "hoje" markers
    if (ts === 'hoje' || ts === 'today' || ts === 'agora' || ts === 'now') return true;
    // Time format like "10:32" or "22:15" — means today
    if (/^\d{1,2}:\d{2}$/.test(ts)) return true;
    // "X minutes ago" patterns
    if (/há \d+ min|just now|\d+ min ago/i.test(ts)) return true;
    // "yesterday" / "ontem" — NOT today
    if (/ontem|yesterday/i.test(ts)) return false;
    // Date format like "04/03/2026" — check if today
    const dateMatch = ts.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dateMatch) {
      const now = new Date();
      const day = parseInt(dateMatch[1]);
      const month = parseInt(dateMatch[2]) - 1;
      const year = parseInt(dateMatch[3]);
      return day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
    }
    // Date without year "04/03"
    const shortDate = ts.match(/^(\d{1,2})\/(\d{1,2})$/);
    if (shortDate) {
      const now = new Date();
      return parseInt(shortDate[1]) === now.getDate() && parseInt(shortDate[2]) - 1 === now.getMonth();
    }
    return false;
  },

  // ==========================================
  // MAP MANAGEMENT — Source of Truth
  // ==========================================

  /**
   * Register a contact — only adds to "active today" if not already there
   */
  registerContact(contact) {
    if (!contact || !contact.phone) return;

    const key = contact.phone.replace(/\D/g, ''); // normalize
    if (!key || key.length < 7) return;

    // Always update allContacts
    this.allContacts.set(key, {
      name: contact.name,
      lastMsg: contact.lastMsg,
      timestamp: contact.timestamp,
      jid: contact.jid,
      unread: contact.unread,
    });

    // Only add to contactsToday if activity is from today
    if (contact.isToday) {
      if (!this.contactsToday.has(key)) {
        // First time seeing this contact active today
        this.contactsToday.set(key, {
          firstSeen: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
        });
        console.log(`[DC Observer] New active contact today: ${key} (total: ${this.contactsToday.size})`);
        this._markDirty();
      }
      // If already exists with today's date, DO NOTHING — no duplicate counting
    }
  },

  // ==========================================
  // INITIAL SCAN — one-time scroll through chat list
  // ==========================================

  async performInitialScan() {
    console.log('[DC Observer] Starting initial scan...');

    const rows = this.getChatRows();
    let scanned = 0;

    for (const row of rows) {
      const contact = this.extractContactFromRow(row);
      if (contact) {
        this.registerContact(contact);
        scanned++;
      }
    }

    this.totalConversations = Math.max(this.totalConversations, this.allContacts.size);

    console.log(`[DC Observer] Initial scan complete: ${scanned} rows, ${this.allContacts.size} contacts, ${this.contactsToday.size} active today`);

    // Force sync after initial scan
    this._forceSync();
  },

  // ==========================================
  // MUTATION OBSERVER — Reactive tracking
  // ==========================================

  startObserving() {
    const container = this.getChatListContainer();
    if (!container) {
      console.warn('[DC Observer] Chat list container not found, retrying in 2s...');
      setTimeout(() => this.startObserving(), 2000);
      return;
    }

    console.log('[DC Observer] Starting MutationObserver on chat list');

    const observer = new MutationObserver((mutations) => {
      let relevantChange = false;

      for (const mutation of mutations) {
        // New nodes added (new chat appeared / chat moved up)
        if (mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;
            const contact = this.extractContactFromRow(node);
            if (contact) {
              this.registerContact(contact);
              relevantChange = true;
            }
            // Also check children (WA may add wrapper divs)
            const childRows = node.querySelectorAll ? node.querySelectorAll('[role="listitem"], [role="row"]') : [];
            for (const child of childRows) {
              const c = this.extractContactFromRow(child);
              if (c) { this.registerContact(c); relevantChange = true; }
            }
          }
        }

        // Attribute/text changes (timestamp updated, unread badge changed)
        if (mutation.type === 'characterData' || mutation.type === 'attributes') {
          // Walk up to find the chat row
          let el = mutation.target;
          for (let i = 0; i < 10 && el; i++) {
            if (el.getAttribute && (el.getAttribute('role') === 'listitem' || el.getAttribute('role') === 'row' || el.getAttribute('data-id'))) {
              const contact = this.extractContactFromRow(el);
              if (contact) { this.registerContact(contact); relevantChange = true; }
              break;
            }
            el = el.parentElement;
          }
        }
      }

      if (relevantChange) {
        this.totalConversations = Math.max(this.totalConversations, this.allContacts.size);
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'aria-label'],
    });

    console.log('[DC Observer] MutationObserver active');
  },

  // ==========================================
  // CURRENT CHAT TRACKING
  // ==========================================

  startChatTracking() {
    // Observe the main chat header to detect which conversation is open
    const checkCurrentChat = () => {
      const header = document.querySelector('header span[title], [data-tab="conversation"] span[title]');
      if (header) {
        const title = header.getAttribute('title') || '';
        if (title !== this.currentChatJid) {
          this.currentChatJid = title;
          // Update presence
          if (window.DC_API && window.DC_API.memberId) {
            window.DC_API.sendHeartbeat(title);
          }
        }
      }
    };

    // Check every 2s (lightweight, just reads one element)
    setInterval(checkCurrentChat, 2000);
  },

  // ==========================================
  // SYNC WITH BACKEND — Debounced + Throttled
  // ==========================================

  _markDirty() {
    this._syncDirty = true;

    // Debounce: wait 3s of no changes
    clearTimeout(this._syncDebounceTimer);
    this._syncDebounceTimer = setTimeout(() => this._attemptSync(), this.SYNC_DEBOUNCE_MS);

    // Throttle: force sync every 30s even if changes keep coming
    const now = Date.now();
    if (now - this._lastSyncTime > this.SYNC_THROTTLE_MS) {
      this._forceSync();
    }
  },

  _forceSync() {
    clearTimeout(this._syncDebounceTimer);
    this._attemptSync();
  },

  async _attemptSync() {
    if (!this._syncDirty) return;
    if (!window.DC_API || !window.DC_API.memberId) return;

    this._syncDirty = false;
    this._lastSyncTime = Date.now();

    const contactsData = {};
    for (const [key, val] of this.contactsToday) {
      contactsData[key] = val;
    }

    console.log(`[DC Observer] Syncing: ${this.totalConversations} total, ${this.contactsToday.size} active today`);

    await window.DC_API.syncChatSnapshot(
      contactsData,
      this.totalConversations,
      this.contactsToday.size
    );
  },

  // ==========================================
  // DAY ROLLOVER CHECK
  // ==========================================

  startDayRolloverCheck() {
    let currentDay = new Date().getDate();
    setInterval(() => {
      const now = new Date().getDate();
      if (now !== currentDay) {
        console.log('[DC Observer] Day changed, resetting contactsToday');
        this.contactsToday.clear();
        currentDay = now;
        this._markDirty();
      }
    }, 60000); // check every minute
  },

  // ==========================================
  // BOOT
  // ==========================================

  async init() {
    console.log('[DC Observer] Initializing...');

    // Wait for chat list to be available
    const waitForChatList = () => {
      return new Promise(resolve => {
        const check = () => {
          if (this.getChatListContainer()) resolve();
          else setTimeout(check, 1000);
        };
        check();
      });
    };

    await waitForChatList();
    console.log('[DC Observer] Chat list found');

    // 1. Initial scan
    await this.performInitialScan();

    // 2. Start reactive observer
    this.startObserving();

    // 3. Start chat tracking
    this.startChatTracking();

    // 4. Start day rollover check
    this.startDayRolloverCheck();

    console.log('[DC Observer] ✅ Fully initialized');
  },

  // ==========================================
  // PUBLIC GETTERS (for dashboard)
  // ==========================================

  getStats() {
    return {
      totalConversations: this.totalConversations,
      activeToday: this.contactsToday.size,
      allContacts: this.allContacts.size,
    };
  },
};

window.DC_OBSERVER = DC_OBSERVER;
