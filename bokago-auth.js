/*
 * BokaGo authentication and authorized demo workspace selection (Milestone B1).
 * Real Supabase Auth + role reads. NO real orders, payments, driver or merchant writes.
 * The database RLS is the security boundary, never the role selector or this script.
 */
'use strict';
(() => {
  const root = document.getElementById('auth-root');
  const button = document.getElementById('auth-account-button');
  const picker = document.getElementById('workspace-picker');
  const switcher = document.getElementById('role-switch');
  const chip = document.querySelector('.demo-chip');
  const settings = window.BOKAGO_SUPABASE || {};
  let client = null;
  let currentUser = null;
  let profile = null;
  let roles = new Set();
  let staffIds = new Set();
  let driverApproved = false;
  let loading = false;
  let activeMode = null;
  let notice = '';
  let noticeError = false;
  let refreshCounter = 0;

  const escapeHtml = input => String(input ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const configured = /^https:\/\/[a-z\d-]+\.supabase\.co\/?$/i.test(settings.url || '') &&
    String(settings.publishableKey || '').startsWith('sb_publishable_');
  const authAvailable = configured && !!window.supabase?.createClient;

  const api = {
    get user() { return currentUser; },
    canRole(role) {
      if (!currentUser) return role === 'customer';
      if (role === 'customer') return true;
      if (role === 'merchant') return staffIds.size > 0;
      if (role === 'driver') return roles.has('driver') && driverApproved;
      if (role === 'admin') return roles.has('admin');
      return false;
    },
    canManageStore(databaseId) { return !!currentUser && !!databaseId && staffIds.has(databaseId); },
    open(mode = 'signin') { show(mode); },
    client: null
  };
  window.BOKAGO_AUTH = api;

  function updateHeader() {
    button.textContent = currentUser ? (profile?.full_name?.trim().split(/\s+/)[0] || 'My account') : 'Sign in';
    button.title = currentUser ? `Signed in: ${currentUser.email || 'account'}` : 'Sign in or create account';
    const options = [['customer','Customer']];
    if (api.canRole('merchant')) options.push(['merchant','Restaurant']);
    if (api.canRole('driver')) options.push(['driver','Driver']);
    if (api.canRole('admin')) options.push(['admin','Admin']);
    switcher.innerHTML = options.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
    picker.hidden = options.length <= 1;
    if (!api.canRole(ui.role)) { ui.role='customer'; ui.page='home'; }
    switcher.value = ui.role;
    chip.textContent = 'AUTHENTICATION · ORDERS DEMO';
    render();
  }

  async function updateIdentity() {
    if (!client) return;
    const turn = ++refreshCounter;
    // getUser() verifies the current session with Supabase Auth.
    let user = null;
    try {
      const result = await client.auth.getUser();
      user = result.data?.user || null;
      if (result.error) console.warn('BokaGo: user verification', result.error.message);
    } catch (error) {
      console.warn('BokaGo: could not verify session', error);
    }
    if (turn !== refreshCounter) return;
    const oldId = currentUser?.id || null;
    const newId = user?.id || null;
    if (oldId !== newId) {
      currentUser = null;
      roles = new Set(); staffIds = new Set(); driverApproved = false; profile = null;
      window.bokagoSetDemoAccount?.(newId);
    }
    currentUser = user;
    roles = new Set(); staffIds = new Set(); driverApproved = false; profile = null;
    if (user) {
      // Each request uses the signed-in user's access token; RLS limits readable rows.
      try {
        const [p, r, s, d] = await Promise.all([
          client.from('profiles').select('id,full_name,phone').eq('id',user.id).maybeSingle(),
          client.from('user_roles').select('role').eq('user_id',user.id),
          client.from('restaurant_staff').select('restaurant_id').eq('user_id',user.id),
          client.from('drivers').select('approved').eq('user_id',user.id).maybeSingle()
        ]);
        if (turn !== refreshCounter) return;
        const error = [p, r, s, d].find(x => x.error)?.error;
        if (error) throw error;
        profile = p.data;
        roles = new Set((r.data || []).map(x => x.role));
        staffIds = new Set((s.data || []).map(x => x.restaurant_id));
        driverApproved = !!d.data?.approved;
      } catch (e) {
        console.warn('BokaGo: unable to verify roles; privileged access remains locked.', e);
        roles = new Set(); staffIds = new Set(); driverApproved = false;
        notice = 'You are signed in, but role permissions could not be loaded. Your account is restricted to customer view until they can be verified.';
        noticeError = true;
      }
    }
    if (turn !== refreshCounter) return;
    updateHeader();
    if (activeMode === 'account' && root.hasChildNodes()) draw();
  }

  function show(mode) {
    activeMode = mode;
    notice = '';
    noticeError = false;
    draw();
    const first = root.querySelector('input');
    if (first) first.focus();
  }
  function close() {
    activeMode = null;
    root.innerHTML = '';
    button.focus();
  }
  function message(text, isError=false) {
    notice = text;
    noticeError = isError;
    draw();
  }
  function draw() {
    if (!activeMode) { root.innerHTML = ''; return; }
    const heading = ({signin:'Welcome back',signup:'Join BokaGo',forgot:'Reset your password',newpassword:'Choose a new password',account:'Your account'})[activeMode] || 'Your account';
    const form = activeMode === 'signin' ? `
      <form class="auth-form" id="auth-form">
        <label class="auth-field">Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label class="auth-field">Password<input name="password" type="password" autocomplete="current-password" required></label>
        <button class="auth-submit" type="submit">Sign in</button>
      </form>
      <div class="auth-actions"><button class="auth-link" data-auth-action="switch-signup">Create an account</button><button class="auth-link" data-auth-action="switch-forgot">Forgot password?</button></div>
    ` : activeMode === 'signup' ? `
      <form class="auth-form" id="auth-form">
        <label class="auth-field">Name (optional)<input name="name" type="text" autocomplete="name" maxlength="80"></label>
        <label class="auth-field">Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label class="auth-field">Password (minimum 8 characters)<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
        <button class="auth-submit" type="submit">Create customer account</button>
      </form>
      <div class="auth-actions"><button class="auth-link" data-auth-action="switch-signin">Already have an account? Sign in</button></div>
    ` : activeMode === 'forgot' ? `
      <form class="auth-form" id="auth-form">
        <label class="auth-field">Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <button class="auth-submit" type="submit">Send password reset link</button>
      </form>
      <div class="auth-actions"><button class="auth-link" data-auth-action="switch-signin">Return to sign in</button></div>
    ` : activeMode === 'newpassword' ? `
      <form class="auth-form" id="auth-form">
        <label class="auth-field">New password (minimum 8 characters)<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
        <button class="auth-submit" type="submit">Update password</button>
      </form>
    ` : `
      <div class="auth-account"><strong>${escapeHtml(profile?.full_name || 'BokaGo account')}</strong><span>${escapeHtml(currentUser?.email || 'Not signed in')}</span></div>
      <div>${[['customer','Customer'],['merchant','Restaurant'],['driver','Driver'],['admin','Admin']].filter(([r])=>api.canRole(r)).map(([,label])=>`<span class="auth-role">${label}</span>`).join('')}</div>
      ${roles.has('driver')&&!driverApproved?'<p class="auth-muted">Your driver account is awaiting approval.</p>':''}
      <p class="auth-muted">Only platform administrators can assign restaurant, driver or administration privileges. Customer accounts cannot grant themselves these roles.</p>
      <button class="auth-submit" data-auth-action="signout" type="button">Sign out</button>
    `;
    root.innerHTML = `<div class="auth-shade" data-auth-action="backdrop">
      <section class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div class="auth-top"><div><span class="eyebrow">BOKAGO · ACCOUNT ACCESS</span><h2 id="auth-title">${heading}</h2></div><button class="auth-close" aria-label="Close account window" data-auth-action="close" type="button">×</button></div>
        <p class="auth-muted">${activeMode==='account'?'Account details are managed in Supabase.': 'Customer registration is open. Restaurant, driver and admin access is assigned only after approval.'}</p>
        ${notice?`<div class="auth-message ${noticeError?'error':''}" role="status">${escapeHtml(notice)}</div>`:''}
        ${form}
        <p class="auth-muted">Prototype: catalog and account access are real; orders, payments and deliveries are still simulated locally.</p>
      </section>
    </div>`;
  }

  root.addEventListener('click', async event => {
    const el = event.target.closest('[data-auth-action]');
    if (!el || loading) return;
    const action = el.dataset.authAction;
    if (action === 'backdrop' && event.target !== el) return;
    if (action === 'close' || action === 'backdrop') {close(); return;}
    if (action === 'switch-signup') return show('signup');
    if (action === 'switch-signin') return show('signin');
    if (action === 'switch-forgot') return show('forgot');
    if (action === 'signout') {
      if (!client) return message('Authentication is unavailable. Verify your project configuration.', true);
      try {
        loading = true;
        const {error} = await client.auth.signOut({scope:'local'});
        if (error) throw error;
        await updateIdentity();
        close();
        toast('Signed out. Demo account details on this device were cleared.');
      } catch (e) { message(e.message || 'Could not sign out',true); }
      finally { loading = false; }
    }
  });

  document.addEventListener('click', e => {
    if (e.target.closest('[data-auth-action="open"]')) {
      e.preventDefault();
      if (!authAvailable) return toast('Authentication is unavailable. Check your Supabase configuration and network.');
      show(currentUser ? 'account' : 'signin');
    }
  });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape'&&activeMode) {e.stopPropagation();close();}
  });
  root.addEventListener('submit',async e=>{
    if(e.target.id!=='auth-form')return;
    e.preventDefault();
    if(!client || loading)return;
    const mode=activeMode;
    const fd=new FormData(e.target);
    const email=String(fd.get('email')||'').trim();
    const password=String(fd.get('password')||'');
    const name=String(fd.get('name')||'').trim();
    const submit=e.target.querySelector('button[type="submit"]');
    loading=true;if(submit)submit.disabled=true;
    try{
      if((mode==='signup'||mode==='newpassword') && password.length<8)throw new Error('Use a password of at least eight characters.');
      if(mode==='signup'){
        const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:location.origin+location.pathname}});
        if(error)throw error;
        if(data.session)await updateIdentity();
        message(data.session?'Account created and signed in.':'Check your email for the confirmation link, then return to this app.');
      }else if(mode==='signin'){
        const {error}=await client.auth.signInWithPassword({email,password});
        if(error)throw error;
        await updateIdentity();
        close();
        toast('Signed in successfully.');
      }else if(mode==='forgot'){
        const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
        if(error)throw error;
        message('If an account exists for this address, a reset email will be sent.');
      }else if(mode==='newpassword'){
        const {error}=await client.auth.updateUser({password});
        if(error)throw error;
        message('Password updated. Your account is ready.');
      }
    }catch(error){message(error.message||'Something went wrong. Please try again.',true)}
    finally{loading=false; const current=root.querySelector('button[type="submit"]');if(current)current.disabled=false;}
  });

  if(!configured){
    button.textContent='Connect account';
    button.title='Add the Project URL and Publishable key in supabase-config.js';
    console.info('BokaGo: Supabase Auth not configured. Guest catalog is available.');
    return;
  }
  if(!window.supabase?.createClient){
    button.textContent='Sign in unavailable';
    button.title='Could not load the Supabase JavaScript client. Please check your internet connection.';
    console.warn('BokaGo: Supabase Auth JavaScript library unavailable.');
    return;
  }
  try{
    client=window.supabase.createClient(settings.url,settings.publishableKey,{
      auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}
    });
    api.client=client;
    client.auth.onAuthStateChange((event,session)=>{
      if(event==='PASSWORD_RECOVERY')setTimeout(()=>show('newpassword'),0);
      // Do not await Supabase requests from inside the auth-state callback.
      setTimeout(updateIdentity,0);
    });
    updateIdentity();
  }catch(e){
    console.error('BokaGo auth startup failed:',e);
    button.textContent='Sign in unavailable';
  }
})();
