/* ══════════════════════════════════════════════════
   AGAVE TECHGIG — Auth + Invitation System
══════════════════════════════════════════════════ */

let regRole = 'freelancer';

function switchAuth(mode) {
  document.getElementById('loginForm').style.display     = mode === 'login'    ? 'block' : 'none';
  document.getElementById('registerForm').style.display  = mode === 'register' ? 'block' : 'none';
  document.getElementById('atLogin').classList.toggle('active', mode === 'login');
  document.getElementById('atReg').classList.toggle('active',   mode === 'register');
  document.getElementById('loginError').style.display   = 'none';
  document.getElementById('regError').style.display     = 'none';
}

function pickRole(role) {
  regRole = role;
  document.getElementById('roleF').classList.toggle('active', role === 'freelancer');
  document.getElementById('roleC').classList.toggle('active', role === 'client');
  document.getElementById('freelancerExtras').style.display = role === 'freelancer' ? 'block' : 'none';
  document.getElementById('companyField').style.display     = role === 'client'     ? 'block' : 'none';
  const btn = document.getElementById('regSubmitBtn');
  if (btn) btn.textContent = role === 'freelancer' ? 'Request Consultant Access' : 'Request Company Access';
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('loginPass').value;
  const errEl = document.getElementById('loginError');
  if (!email || !pass) { showFormError(errEl, 'Please enter your email and password.'); return; }
  const user = Object.values(APP.users).find(u => u.email.toLowerCase() === email && u.password === pass);
  if (!user) { showFormError(errEl, 'Invalid email or password.'); return; }
  bootSession(user.id);
}

function demoLogin(role) {
  bootSession(role === 'freelancer' ? 'demo_freelancer' : 'demo_client');
}

function doRegister() {
  const first    = document.getElementById('regFirst').value.trim();
  const last     = document.getElementById('regLast').value.trim();
  const email    = document.getElementById('regEmail').value.trim().toLowerCase();
  const country  = document.getElementById('regCountry').value;
  const pass     = document.getElementById('regPass').value;
  const invCode  = document.getElementById('regInvCode').value.trim();
  const errEl    = document.getElementById('regError');

  if (!first || !last || !email || !country || !pass) { showFormError(errEl, 'Please fill in all required fields.'); return; }
  if (pass.length < 8) { showFormError(errEl, 'Password must be at least 8 characters.'); return; }
  if (Object.values(APP.users).find(u => u.email.toLowerCase() === email)) { showFormError(errEl, 'An account with this email already exists.'); return; }

  const hasCode   = invCode && VALID_CODES.includes(invCode.toUpperCase());
  const id        = generateId('u');
  const qualStatus = hasCode ? 'review' : 'pending'; // invited → goes to review; no code → pending
  const base = { id, email, password: pass, country, role: regRole, messages: [], qualStatus };

  if (regRole === 'freelancer') {
    const spec    = document.getElementById('regSpec').value;
    const rate    = parseInt(document.getElementById('regRate').value) || 80;
    const linkedin = document.getElementById('regLinkedIn').value.trim();
    APP.users[id] = {
      ...base,
      name: first+' '+last, title: spec || 'Tech Specialist', rate, available: false,
      bio: 'Profile under review. Our team will contact you within 48 hours to schedule your qualification interview.',
      linkedin, linkedinConnected: !!linkedin, github: '',
      skills: [], certs: [], portfolio: [], reviews: [], bids: [],
      rating: 0, jobsCompleted: 0, successRate: 100,
    };
  } else {
    const company = document.getElementById('regCompany').value.trim() || (first+' '+last);
    APP.users[id] = {
      ...base, name: first+' '+last, company,
      industry: '', companySize: '1–10', website: '',
      projectsPosted: 0, talentHired: 0, totalSpend: 0,
    };
  }

  if (!hasCode) {
    APP.pendingApplications = APP.pendingApplications || [];
    APP.pendingApplications.push({ id, name: first+' '+last, email, role: regRole, appliedAt: new Date().toISOString() });
  }

  saveDB();
  bootSession(id);

  if (hasCode) {
    toast('🎉 Access granted! Welcome to Agave TechGig. Our team will reach out within 48 hours.', 'info');
  } else {
    toast('✅ Application submitted! We\'ll contact you within 48 hours.', 'info');
  }
}

function bootSession(userId) {
  APP.currentUserId = userId;
  saveDB();
  document.getElementById('authWall').style.display   = 'none';
  document.getElementById('appShell').style.display   = 'block';
  buildNav();
  renderAll();
  showPage('home');
}

function doLogout() {
  APP.currentUserId = null;
  saveDB();
  document.getElementById('appShell').style.display = 'none';
  document.getElementById('authWall').style.display = 'grid';
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPass').value  = '';
  document.getElementById('loginError').style.display = 'none';
}

function showFormError(el, msg) { el.textContent = msg; el.style.display = 'block'; }

function buildNav() {
  const user = getCurrentUser();
  if (!user) return;
  const initials = user.name ? user.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() : '?';
  document.getElementById('navAvatar').textContent = initials;
  const ll = lang === 'es';
  const links = [
    { label: ll ? 'Explorar' : 'Explore',   page: 'home' },
    { label: ll ? 'Proyectos' : 'Projects', page: 'projects' },
    { label: ll ? 'Talento' : 'Talent',     page: 'talent' },
    { label: ll ? 'Perfil' : 'Profile',     page: 'profile' },
  ];
  document.getElementById('navLinks').innerHTML = links.map(l =>
    `<button class="nav-link" id="nl_${l.page}" onclick="showPage('${l.page}')">${l.label}</button>`
  ).join('');
}

function checkSession() {
  if (APP.currentUserId && APP.users[APP.currentUserId]) {
    document.getElementById('authWall').style.display = 'none';
    document.getElementById('appShell').style.display = 'block';
    buildNav();
    renderAll();
    showPage('home');
  }
}
