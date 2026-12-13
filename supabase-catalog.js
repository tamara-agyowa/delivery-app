/*
 * BokaGo Milestone B0: Supabase read-only menu + restaurant catalog.
 * Orders, payments, driver/merchant/admin actions and identity are STILL demo/local.
 * Uses Supabase's PostgREST API (no external JavaScript dependency).
 */
'use strict';
(() => {
  const statusEl = document.getElementById('backend-status');
  const setStatus = (mode, message) => {
    statusEl.dataset.mode = mode;
    statusEl.textContent = message;
  };
  const conf = window.BOKAGO_SUPABASE || {};
  const key = String(conf.publishableKey || '').trim();
  const rawUrl = String(conf.url || '').trim();
  if (!rawUrl || rawUrl.startsWith('PASTE_') || !key || key.startsWith('PASTE_')) {
    setStatus('demo', 'DEMO MODE · Add your Project URL and Publishable key in supabase-config.js. Everything still runs locally.');
    return;
  }
  let base;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/i.test(parsed.hostname)) {
      throw new Error('Expected an HTTPS Supabase project URL ending in .supabase.co');
    }
    if (!key.startsWith('sb_publishable_')) {
      throw new Error('Expected a Publishable key starting with sb_publishable_');
    }
    base = parsed.origin;
  } catch (e) {
    setStatus('error', `CONFIGURATION ERROR · ${e.message}. The local demo is still available.`);
    return;
  }

  const getRows = async (table, query) => {
    const response = await fetch(`${base}/rest/v1/${table}?${query}`, {
      method: 'GET',
      headers: { apikey: key, Accept: 'application/json' },
      cache: 'no-store'
    });
    if (!response.ok) {
      let detail = '';
      try { detail = String((await response.json()).message || '').slice(0, 100); } catch {}
      throw new Error(`${table}: HTTP ${response.status}${detail ? ' (' + detail + ')' : ''}`);
    }
    const json = await response.json();
    if (!Array.isArray(json)) throw new Error(`${table}: unexpected response`);
    return json;
  };

  const sync = async () => {
    setStatus('connecting', 'Connecting to the BokaGo catalog in Supabase… Orders and payments remain demo-only.');
    try {
      const restaurants = await getRows('restaurants', 'select=id,slug,name,type,area,cuisine,description,is_open,delivery_fee,eta_min_minutes,eta_max_minutes&is_active=eq.true&order=name.asc');
      const menuItems = await getRows('menu_items', 'select=restaurant_id,external_ref,section,name,description,price,available&order=section.asc,name.asc');
      if (!restaurants.length) {
        setStatus('error', 'Supabase connected, but no active restaurants were returned. The original demo catalog remains available.');
        return;
      }
      const mapped = restaurants.map(r => {
        // Presentation-only templates are local, but all visible names, prices, opening status and menu data come from Supabase.
        const template = DEMO_STORES.find(s => s.id === r.slug) || DEMO_STORES.find(s => s.type === r.type);
        const ownTemplate = DEMO_STORES.find(s => s.id === r.slug);
        const fee = Number(r.delivery_fee);
        return {
          id: r.slug,
          databaseId: r.id,
          name: r.name,
          area: r.area,
          type: r.type,
          cuisine: r.cuisine,
          description: r.description,
          is_open: r.is_open,
          cat: ownTemplate?.cat || (r.type === 'grocery' ? ['Groceries'] : ['Caribbean']),
          emoji: template?.emoji || (r.type === 'grocery' ? '🛒' : '🍽️'),
          bg: template?.bg || '#d1ae72',
          photo: template?.photo || 'photo-1547592180-85f173990554',
          featured: true,
          free: fee === 0,
          fee,
          time: Number(r.eta_min_minutes) || 30,
          menu: menuItems.filter(m => m.restaurant_id === r.id).map(m => {
            const old = ownTemplate?.menu.find(x => x.id === m.external_ref);
            return {
              id: m.external_ref || `${r.id}:${m.name}`,
              name: m.name,
              desc: m.description,
              price: Number(m.price),
              section: m.section,
              available: m.available,
              emoji: old?.emoji || template?.emoji || '🍽️'
            };
          })
        };
      });
      // Do not mix the eight hardcoded merchants with Supabase results.
      STORES.splice(0, STORES.length, ...mapped);
      if (!STORES.some(s => s.id === db.merchantStore)) db.merchantStore = STORES[0].id;
      if (db.cart.storeId && !STORES.some(s => s.id === db.cart.storeId)) {
        db.cart = {storeId:null,items:[]};
        db.promo = '';
      }
      if (ui.storeId && !STORES.some(s => s.id === ui.storeId)) ui.storeId = null;
      if (ui.page === 'store' && !ui.storeId) ui.page = 'home';
      // Catalog only: retained sample orders, checkout, driver and restaurant controls are local to this browser.
      render();
      const count = mapped.reduce((n, r) => n + r.menu.length, 0);
      setStatus('connected', `CONNECTED TO SUPABASE · ${mapped.length} demo restaurants and ${count} menu items loaded from the shared database. ORDERS, LOGIN, ROLES & PAYMENTS ARE STILL SIMULATED.`);
    } catch (e) {
      console.error('BokaGo Supabase catalog connection failed', e);
      setStatus('error', `SUPABASE CONNECTION FAILED · ${e.message}. The original sample catalog is still available.`);
    }
  };
  sync();
})();
