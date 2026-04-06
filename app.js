/* ══════════════════════════════════════════════════
   AGAVE TECHGIG — App Controller
   LinkedIn · Qualification · Navigation · Actions
══════════════════════════════════════════════════ */

let lang = 'en';
let currentBidProjId = null;
let projFilter = 'all';
let talentFilter = 'all';
let projPageFilter = 'all';
let bidsFilter = 'all';

/* ── INIT ──────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initDB();
  checkSession();
});

function setupHeroCTAs() {
  const user = getCurrentUser();
  const el = document.getElementById('heroCTAs');
  if (!el) return;
  if (!user) {
    el.innerHTML = `<button class="btn btn-primary btn-xl" onclick="switchAuth('register')">Request an Invitation</button><button class="btn btn-outline btn-xl" onclick="switchAuth('login')">Sign In</button>`;
    return;
  }
  if (user.role === 'freelancer') {
    el.innerHTML = `<button class="btn btn-primary btn-xl" onclick="showPage('projects')">🔍 Browse Projects</button><button class="btn btn-ai btn-xl" onclick="runAIMatch()">✦ AI Match Me</button>`;
  } else {
    el.innerHTML = `<button class="btn btn-primary btn-xl" onclick="showPage('profile');setTimeout(()=>clientTab(document.querySelectorAll('#clientTabs .tab')[1],'cPostTab'),100)">📋 Post a Project</button><button class="btn btn-outline btn-xl" onclick="showPage('talent')">👥 Browse Talent</button>`;
  }
}

/* ── PAGE NAVIGATION ───────────────────────────── */
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  const pg = document.getElementById(name + 'Page');
  if (pg) pg.style.display = 'block';
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const nl = document.getElementById('nl_' + name);
  if (nl) nl.classList.add('active');
  window.scrollTo(0, 0);
  if (name === 'home')     { renderHomeProjects(); renderHomeTalent(); setupHeroCTAs(); }
  if (name === 'projects') renderPageProjects();
  if (name === 'talent')   renderTalentPage();
  if (name === 'profile')  renderProfile();
  if (name === 'messages') renderMessages();
}

/* ── RENDER ORCHESTRATION ──────────────────────── */
function renderAll() {
  renderHomeProjects();
  renderHomeTalent();
  renderProfile();
  renderPageProjects();
  renderTalentPage();
  applyLang(lang);
  setupHeroCTAs();
  buildNav();
}

function renderHomeProjects(filter) {
  if (filter !== undefined) projFilter = filter;
  const grid = document.getElementById('homeProjectGrid');
  if (!grid) return;
  const all = getProjects(projFilter);
  grid.innerHTML = all.slice(0, 6).map(p => makeProjectCard(p)).join('') ||
    `<div style="color:var(--muted);font-size:.85rem;grid-column:1/-1;padding:1.5rem;text-align:center">No projects found.</div>`;
  const lb = document.getElementById('loadMoreProj');
  if (lb) lb.style.display = all.length > 6 ? 'inline-flex' : 'none';
}

function loadMoreProjects() {
  const all = getProjects(projFilter);
  const grid = document.getElementById('homeProjectGrid');
  const cur = grid.children.length;
  grid.innerHTML += all.slice(cur, cur + 6).map(p => makeProjectCard(p)).join('');
  if (cur + 6 >= all.length) document.getElementById('loadMoreProj').style.display = 'none';
}

function renderHomeTalent() {
  const grid = document.getElementById('homeTalentGrid');
  if (!grid) return;
  grid.innerHTML = getTalent().slice(0, 6).map(t => makeTalentCard(t)).join('');
}

function filterProjects(el, cat) {
  document.querySelectorAll('#projFilters .fpill').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderHomeProjects(cat);
}

function renderPageProjects() {
  const grid = document.getElementById('pageProjectGrid');
  if (!grid) return;
  let all = getProjects(projPageFilter);
  const sort = document.getElementById('projSort')?.value || 'newest';
  if (sort === 'budget_high') all.sort((a, b) => b.budget - a.budget);
  else if (sort === 'budget_low') all.sort((a, b) => a.budget - b.budget);
  else if (sort === 'bids_low') all.sort((a, b) => (a.bids?.length || 0) - (b.bids?.length || 0));
  else all.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
  grid.innerHTML = all.map(p => makeProjectCard(p)).join('') ||
    `<div style="color:var(--muted);font-size:.85rem;grid-column:1/-1;padding:1.5rem;text-align:center">No projects match this filter.</div>`;
}

function filterPageProjects(el, cat) {
  projPageFilter = cat;
  document.querySelectorAll('#projPageFilters .fpill').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderPageProjects();
}

function renderTalentPage() {
  const grid = document.getElementById('pageTalentGrid');
  if (!grid) return;
  let all = getTalent(talentFilter);
  const sort = document.getElementById('talentSort')?.value || 'rating';
  if (sort === 'rate_low') all.sort((a, b) => a.rate - b.rate);
  else if (sort === 'rate_high') all.sort((a, b) => b.rate - a.rate);
  else if (sort === 'jobs') all.sort((a, b) => b.jobs - a.jobs);
  else all.sort((a, b) => b.rating - a.rating);
  grid.innerHTML = all.map(t => makeTalentCard(t)).join('');
  const finder = document.getElementById('clientTalentFinder');
  if (finder) finder.style.display = isClient() ? 'block' : 'none';
}

function filterTalent(el, cat) {
  talentFilter = cat;
  document.querySelectorAll('#talentFilters .fpill').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderTalentPage();
}

/* ── CARD BUILDERS ─────────────────────────────── */
function makeProjectCard(p) {
  const user = getCurrentUser();
  const canBid = user?.role === 'freelancer';
  const myBid = canBid && p.bids?.find(b => b.bidder === user.id);
  const bLabel = lang === 'es' ? 'ofertas' : 'bids';
  return `<div class="card" onclick="openProjectModal('${p.id}')">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;margin-bottom:.65rem">
      <div style="flex:1">
        <div class="card-title">${p.title}</div>
        <div class="card-sub">${p.flag || ''} ${p.company} · ${p.location || ''}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div class="card-price">${formatCurrency(p.budget)}</div>
        <div style="font-size:.66rem;color:var(--muted)">${p.budgetType}</div>
      </div>
    </div>
    <div class="card-body">${(p.desc || '').slice(0, 130)}…</div>
    <div class="tags">${(p.tags || []).slice(0, 4).map(t => `<span class="tag tag-p">${t}</span>`).join('')}${p.certs?.length ? `<span class="tag tag-a">🏅 ${p.certs[0]}</span>` : ''}</div>
    <div class="card-footer">
      <span>⏱ ${p.duration}</span>
      <span>📊 ${p.level}</span>
      <span>${(p.bids || []).length} ${bLabel}</span>
      ${canBid ? (myBid ? `<span class="tag tag-g">✓ ${lang === 'es' ? 'Ofertado' : 'Bid sent'}</span>` : `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openBidModal('${p.id}')">${lang === 'es' ? 'Ofertar' : 'Bid Now'}</button>`) : ''}
      ${!canBid && user?.role === 'client' ? `<button class="btn btn-sm btn-outline" onclick="event.stopPropagation();openProjectBids('${p.id}')">View Bids</button>` : ''}
    </div>
  </div>`;
}

function makeTalentCard(t) {
  const qualBadge = t.qualStatus === 'approved' ? `<span class="card-badge-qual">✅ Agave Qualified</span>` : '';
  const liBadge = t.linkedinConnected ? `<span class="tag" style="background:#E8F0FD;color:#0A66C2;font-size:.63rem">in Verified</span>` : '';
  return `<div class="card" onclick="openTalentModal('${t.id}')">
    <div style="display:flex;align-items:center;gap:.65rem;margin-bottom:.65rem">
      <div class="avatar" style="background:${t.color}">${t.initials}</div>
      <div>
        <div class="card-title">${t.name}</div>
        <div class="card-sub">${t.title} · ${t.country}</div>
      </div>
    </div>
    <div class="card-body">${(t.bio || '').slice(0, 95)}…</div>
    <div class="tags" style="margin-bottom:.6rem">${(t.skills || []).slice(0, 4).map(s => `<span class="tag tag-p">${s}</span>`).join('')}</div>
    <div class="card-footer">
      <span class="card-price">${formatCurrency(t.rate)}/hr</span>
      <span class="card-rating">★ ${t.rating || '—'}</span>
      <span style="color:var(--muted)">${t.jobs} jobs</span>
      ${qualBadge}${liBadge}
    </div>
  </div>`;
}

/* ── PROFILE ───────────────────────────────────── */
function renderProfile() {
  const user = getCurrentUser();
  if (!user) return;
  if (user.role === 'freelancer') {
    document.getElementById('freelancerProfile').style.display = 'block';
    document.getElementById('clientProfile').style.display = 'none';
    renderFreelancerProfile(user);
  } else {
    document.getElementById('freelancerProfile').style.display = 'none';
    document.getElementById('clientProfile').style.display = 'block';
    renderClientProfile(user);
  }
}

function renderFreelancerProfile(user) {
  const ini = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const av = document.getElementById('profAvatarXL');
  if (av) { av.textContent = ini; }

  const pn = document.getElementById('profName'); if (pn) pn.textContent = user.name;
  const pt = document.getElementById('profTitle'); if (pt) pt.textContent = user.title;
  const ab = document.getElementById('availBadge');
  if (ab) { ab.textContent = user.available ? '● Available' : '● Not Available'; ab.className = 'avail-badge' + (user.available ? '' : ' busy'); }
  const at = document.getElementById('availToggle'); if (at) at.checked = !!user.available;

  const pmt = document.getElementById('profMetaTags');
  if (pmt) pmt.innerHTML = [
    `<span class="tag tag-p">${user.country}</span>`,
    `<span class="tag tag-a">$${user.rate}/hr</span>`,
    user.rating ? `<span class="tag tag-p">★ ${user.rating}</span>` : '',
    user.linkedinConnected ? `<span class="tag" style="background:#E8F0FD;color:#0A66C2">in LinkedIn</span>` : '',
  ].join('');

  const pk = document.getElementById('profKPIs');
  if (pk) pk.innerHTML = [
    { n: `$${user.rate}/hr`, l: lang === 'es' ? 'Tarifa' : 'Rate', c: 'var(--p600)' },
    { n: user.successRate + '%', l: lang === 'es' ? 'Éxito' : 'Success', c: 'var(--teal)' },
    { n: user.jobsCompleted, l: lang === 'es' ? 'Proyectos' : 'Jobs', c: 'var(--gold)' },
    { n: user.rating || '—', l: 'Rating', c: '#BE185D' },
  ].map(k => `<div class="kpi"><div class="kpi-n" style="color:${k.c}">${k.n}</div><div class="kpi-l">${k.l}</div></div>`).join('');

  renderQualStatus(user);
  renderLinkedInSection(user);

  const sl = document.getElementById('skillsList');
  if (sl) sl.innerHTML = (user.skills || []).map(s =>
    `<div class="skill-row">
      <span class="skill-name">${s.name}</span>
      <div class="skill-bar"><div class="skill-fill" style="width:${s.pct}%"></div></div>
      <span class="skill-pct">${s.pct}%</span>
      <button onclick="removeSkill('${s.name}')" style="background:none;border:none;color:var(--muted2);cursor:pointer;font-size:.85rem;padding:0 .2rem">×</button>
    </div>`
  ).join('') || `<p style="color:var(--muted);font-size:.85rem">${lang === 'es' ? 'Sin habilidades.' : 'No skills added yet.'}</p>`;

  const certColors = { Salesforce: '#0A66C2', 'Amazon (AWS)': '#F59E0B', 'Google Cloud': '#34D399', 'Microsoft Azure': '#60A5FA', Databricks: '#EF4444', Snowflake: '#8B5CF6', HashiCorp: '#7C3AED', Other: '#888' };
  const cl = document.getElementById('certsList');
  if (cl) cl.innerHTML = (user.certs || []).map(c =>
    `<div class="cert-card">
      <div class="cert-icon" style="background:${c.color || '#888'}18;color:${c.color || '#888'}">☁</div>
      <div class="cert-info">
        <div class="cert-name">${c.name}</div>
        <div class="cert-meta">${c.issuer} · Exp. ${c.expiry || '—'}</div>
        ${c.url ? `<a href="${c.url}" target="_blank" style="font-size:.72rem">View →</a>` : ''}
      </div>
    </div>`
  ).join('') + `<div class="cert-card" style="border-style:dashed;cursor:pointer" onclick="showModal('addCertModal')">
    <div class="cert-icon" style="background:var(--surface3);color:var(--muted)">+</div>
    <div class="cert-info"><div class="cert-name" style="color:var(--muted)">${lang === 'es' ? 'Agregar Certificación' : 'Add Certification'}</div></div>
  </div>`;

  const pl = document.getElementById('portfolioList');
  if (pl) pl.innerHTML = (user.portfolio || []).map(p =>
    `<div class="port-card">
      <div style="display:flex;justify-content:space-between;margin-bottom:.4rem;gap:.5rem">
        <div style="font-weight:700;font-size:.9rem">${p.title}</div>
        <span class="tag tag-g">${formatCurrency(p.value)}</span>
      </div>
      <div style="font-size:.8rem;color:var(--muted);margin-bottom:.4rem">${p.desc}</div>
      <div class="tags">${(p.skills || []).map(s => `<span class="tag tag-p">${s}</span>`).join('')}</div>
      <div style="font-size:.71rem;color:var(--muted2);margin-top:.4rem">Client: ${p.client}${p.url ? ` · <a href="${p.url}" target="_blank">View →</a>` : ''}</div>
    </div>`
  ).join('') || `<p style="color:var(--muted);font-size:.85rem;grid-column:1/-1">${lang === 'es' ? 'Sin proyectos en portfolio.' : 'No portfolio projects yet.'}</p>`;

  renderBidsList();

  const rl = document.getElementById('reviewsList');
  if (rl) rl.innerHTML = (user.reviews || []).map(r =>
    `<div class="review-card">
      <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <div class="review-text">"${r.text}"</div>
      <div class="review-meta">— ${r.client} · ${new Date(r.date).toLocaleDateString()}</div>
    </div>`
  ).join('') || `<p style="color:var(--muted);font-size:.85rem">${lang === 'es' ? 'Sin reseñas todavía.' : 'No reviews yet.'}</p>`;

  const en = document.getElementById('epName'); if (en) en.value = user.name || '';
  const et = document.getElementById('epTitle'); if (et) et.value = user.title || '';
  const er = document.getElementById('epRate'); if (er) er.value = user.rate || '';
  const eb = document.getElementById('epBio'); if (eb) eb.value = user.bio || '';
  const el2 = document.getElementById('epLinkedIn'); if (el2) el2.value = user.linkedin || '';
  const eg = document.getElementById('epGithub'); if (eg) eg.value = user.github || '';

  const bd = document.getElementById('bidsDot');
  if (bd) bd.style.display = (user.bids || []).filter(b => b.status === 'pending').length > 0 ? 'inline-block' : 'none';
}

function renderQualStatus(user) {
  const el = document.getElementById('qualStatusCard');
  if (!el) return;
  const map = {
    pending:  { cls: 'qual-pending',  icon: '⏳', title: 'Application Under Review', desc: 'Our team will review your profile and contact you within 48 hours to schedule your qualification interview.' },
    review:   { cls: 'qual-review',   icon: '🔍', title: 'Qualification In Progress', desc: 'You\'ve been invited for a qualification call. Check your email for scheduling details. We validate English proficiency, technical skills, and real-world experience.' },
    approved: { cls: 'qual-approved', icon: '✅', title: 'Agave Qualified Consultant', desc: 'You\'ve passed the Agave TechGig qualification. Your pre-negotiated rate is confirmed and your profile is visible to verified companies worldwide.' },
    rejected: { cls: 'qual-rejected', icon: '❌', title: 'Not Qualified at This Time', desc: 'Thank you for your interest. Your profile didn\'t meet our current standards. You may reapply in 6 months with additional certifications or experience.' },
  };
  const s = map[user.qualStatus || 'pending'];
  el.innerHTML = `<div class="qual-status-card ${s.cls}"><div class="qual-icon">${s.icon}</div><div class="qual-title">${s.title}</div><div class="qual-desc">${s.desc}${user.qualNotes ? `<br><br><em>${user.qualNotes}</em>` : ''}</div></div>`;
}

function renderLinkedInSection(user) {
  const el = document.getElementById('linkedinSection');
  if (!el) return;
  const status = el.querySelector('#linkedinStatus');
  const actions = el.querySelector('#linkedinActions');
  if (user.linkedinConnected) {
    el.className = 'linkedin-section linkedin-connected';
    if (status) status.textContent = `Connected · ${user.linkedin || 'LinkedIn profile linked'}`;
    if (actions) actions.innerHTML = `<button class="btn btn-sm btn-outline" onclick="showModal('linkedinModal')">Update</button>`;
  } else {
    el.className = 'linkedin-section';
    if (status) status.textContent = 'Connect LinkedIn to auto-import work history, skills, and build trust with companies.';
    if (actions) actions.innerHTML = `<button class="btn btn-linkedin btn-md" onclick="showModal('linkedinModal')"><span style="font-weight:900">in</span> Connect LinkedIn</button>`;
  }
}

function renderClientProfile(user) {
  const ini = (user.name || 'CL').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const ca = document.getElementById('clientAvatarXL'); if (ca) ca.textContent = ini;
  const cn = document.getElementById('clientName'); if (cn) cn.textContent = user.name;
  const cc = document.getElementById('clientCompany'); if (cc) cc.textContent = user.company || '';
  const cm = document.getElementById('clientMetaTags');
  if (cm) cm.innerHTML = [
    `<span class="tag tag-p">${user.country}</span>`,
    `<span class="tag tag-a">${user.industry || 'Technology'}</span>`,
    `<span class="tag tag-p">${user.companySize || '1–10'} employees</span>`,
  ].join('');

  const myProjs = APP.projects.filter(p => p.postedBy === user.id);
  const totalBids = myProjs.reduce((a, p) => a + (p.bids?.length || 0), 0);

  const ck = document.getElementById('clientKPIs');
  if (ck) ck.innerHTML = [
    { n: myProjs.length, l: lang === 'es' ? 'Proyectos' : 'Projects', c: 'var(--p600)' },
    { n: totalBids, l: lang === 'es' ? 'Ofertas' : 'Bids', c: 'var(--p800)' },
    { n: formatCurrency(myProjs.reduce((a, p) => a + (p.budget || 0), 0)), l: 'Budget', c: 'var(--teal)' },
    { n: user.talentHired || 0, l: lang === 'es' ? 'Contratados' : 'Hired', c: 'var(--gold)' },
  ].map(k => `<div class="kpi"><div class="kpi-n" style="color:${k.c}">${k.n}</div><div class="kpi-l">${k.l}</div></div>`).join('');

  const metricsEl = document.getElementById('clientMetrics');
  if (metricsEl) metricsEl.innerHTML = [
    { n: myProjs.length, l: 'Projects Posted', c: 'var(--p600)' },
    { n: totalBids, l: 'Bids Received', c: 'var(--p800)' },
    { n: myProjs.filter(p => p.status === 'open').length, l: 'Active', c: 'var(--teal)' },
    { n: myProjs.filter(p => p.status === 'closed').length, l: 'Completed', c: 'var(--gold)' },
  ].map(m => `<div class="metric-card"><div class="metric-n" style="color:${m.c}">${m.n}</div><div class="metric-l">${m.l}</div></div>`).join('');

  const acts = [];
  myProjs.forEach(p => {
    acts.push({ icon: '📋', text: `Posted "${p.title}"`, time: p.postedAt });
    (p.bids || []).forEach(b => acts.push({ icon: '📩', text: `Bid from ${b.name} on "${p.title}"`, time: b.submittedAt }));
  });
  acts.sort((a, b) => new Date(b.time) - new Date(a.time));
  const actEl = document.getElementById('clientActivity');
  if (actEl) actEl.innerHTML = acts.slice(0, 8).map(a =>
    `<div class="activity-item"><div class="activity-icon">${a.icon}</div><div style="flex:1">${a.text}</div><div style="color:var(--muted);font-size:.71rem">${timeAgo(a.time)}</div></div>`
  ).join('') || `<p style="color:var(--muted);font-size:.85rem">No activity yet.</p>`;

  renderClientProjects(user);
  renderIncomingBids(user);

  const ecn = document.getElementById('ecName'); if (ecn) ecn.value = user.name || '';
  const ecc = document.getElementById('ecCompany'); if (ecc) ecc.value = user.company || '';
  const eci = document.getElementById('ecIndustry'); if (eci) eci.value = user.industry || '';
  const ecw = document.getElementById('ecWebsite'); if (ecw) ecw.value = user.website || '';
}

function renderClientProjects(user) {
  const projs = APP.projects.filter(p => p.postedBy === user.id);
  const el = document.getElementById('clientProjectsList');
  if (!el) return;
  el.innerHTML = projs.length ? projs.map(p =>
    `<div class="card card-accent" style="margin-bottom:.75rem">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem">
        <div><div class="card-title">${p.title}</div><div class="card-sub">${p.category} · ${p.duration} · ${formatCurrency(p.budget)}</div></div>
        <div style="display:flex;gap:.5rem;align-items:center">
          <span class="tag ${p.status === 'open' ? 'tag-g' : 'tag-r'}">${p.status}</span>
          <button class="btn btn-sm btn-outline" onclick="openProjectBids('${p.id}')">📩 ${(p.bids || []).length} Bids</button>
          <button class="btn btn-sm btn-danger" onclick="closeProject('${p.id}')">Close</button>
        </div>
      </div>
      <div class="card-body">${(p.desc || '').slice(0, 120)}…</div>
      <div class="tags">${(p.tags || []).map(t => `<span class="tag tag-p">${t}</span>`).join('')}</div>
    </div>`
  ).join('') : `<div style="text-align:center;padding:2rem;color:var(--muted)">
    <p>No projects yet.</p>
    <button class="btn btn-primary btn-md" style="margin-top:.75rem" onclick="clientTab(document.querySelectorAll('#clientTabs .tab')[1],'cPostTab')">Post First Project</button>
  </div>`;
}

function renderIncomingBids(user) {
  const myProjs = APP.projects.filter(p => p.postedBy === user.id);
  const all = [];
  myProjs.forEach(p => (p.bids || []).forEach(b => all.push({ ...b, projectId: p.id, projectTitle: p.title })));
  all.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  const el = document.getElementById('incomingBidsList');
  if (!el) return;
  el.innerHTML = all.length ? all.map(b =>
    `<div class="incoming-bid">
      <div class="incoming-bid-header">
        <div class="avatar" style="background:var(--p600)">${(b.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
        <div style="flex:1">
          <div style="font-weight:700">${b.name}</div>
          <div style="font-size:.75rem;color:var(--muted)">On: ${b.projectTitle} · ${timeAgo(b.submittedAt)}</div>
        </div>
        <div style="text-align:right">
          <div class="card-price">${formatCurrency(b.amount)}</div>
          <div style="font-size:.71rem;color:var(--muted)">${b.delivery}</div>
        </div>
      </div>
      <div style="font-size:.82rem;color:var(--muted);margin-bottom:.75rem;line-height:1.65">${b.proposal}</div>
      ${b.attachment ? `<div style="font-size:.75rem;margin-bottom:.75rem">📎 <a href="${b.attachment}" target="_blank">Work samples</a></div>` : ''}
      <div class="incoming-bid-actions">
        <button class="btn btn-sm btn-success" onclick="respondBid('${b.projectId}','${b.bidder}','accepted')">✓ Accept</button>
        <button class="btn btn-sm btn-outline" onclick="respondBid('${b.projectId}','${b.bidder}','shortlisted')">⭐ Shortlist</button>
        <button class="btn btn-sm btn-danger"  onclick="respondBid('${b.projectId}','${b.bidder}','declined')">✗ Decline</button>
        <button class="btn btn-sm btn-ghost"   onclick="openMessage('${b.projectId}','${b.bidder}')">💬 Message</button>
      </div>
    </div>`
  ).join('') : `<div style="text-align:center;padding:2rem;color:var(--muted)"><div style="font-size:2rem;margin-bottom:.5rem">📭</div><p>No bids received yet.</p></div>`;
  const dot = document.getElementById('inBidDot');
  if (dot) dot.style.display = all.filter(b => b.status === 'pending').length > 0 ? 'inline-block' : 'none';
}

function renderBidsList(filter) {
  if (filter !== undefined) bidsFilter = filter;
  const user = getCurrentUser();
  const bids = (user?.bids || []).filter(b => bidsFilter === 'all' || b.status === bidsFilter);
  const el = document.getElementById('bidsList');
  if (!el) return;
  el.innerHTML = bids.length ? bids.map(b => {
    const p = getProject(b.pid);
    return `<div class="bid-row">
      <div style="flex:1">
        <div style="font-weight:700;font-size:.88rem">${b.projectTitle || p?.title || 'Project'}</div>
        <div style="font-size:.75rem;color:var(--muted)">${p?.company || ''} · ${timeAgo(b.submittedAt)}</div>
      </div>
      <span style="font-family:'Playfair Display',serif;font-size:.95rem;font-weight:800;color:var(--teal)">${formatCurrency(b.amount)}</span>
      <span class="bid-status status-${b.status}">${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</span>
      ${b.status === 'accepted' ? `<button class="btn btn-sm btn-outline" onclick="openMessage('${b.pid}')">💬 Chat</button>` : ''}
    </div>`;
  }).join('') : `<div style="text-align:center;padding:2rem;color:var(--muted)"><div style="font-size:2rem;margin-bottom:.5rem">📭</div><p>${lang === 'es' ? 'Sin ofertas en esta categoría.' : 'No bids in this category.'}</p></div>`;
}

function filterBids(el, f) {
  document.querySelectorAll('#bidsTab .fpill').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderBidsList(f);
}

/* ── MODALS ────────────────────────────────────── */
function closeModal(id, event) {
  if (event && event.target !== event.currentTarget) return;
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}
function showModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'flex';
}

/* ── PROJECT DETAIL ────────────────────────────── */
function openProjectModal(pid) {
  const p = getProject(pid); if (!p) return;
  const user = getCurrentUser();
  const canBid = user?.role === 'freelancer';
  const myBid = canBid && p.bids?.find(b => b.bidder === user.id);
  document.getElementById('projModalTitle').textContent = p.title;
  document.getElementById('projModalBody').innerHTML = `
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.75rem;margin-bottom:1rem">
      <div>
        <div style="font-size:.84rem;color:var(--muted);margin-bottom:.4rem">${p.flag || ''} ${p.company} · Posted ${timeAgo(p.postedAt)}</div>
        <div class="tags">${(p.tags || []).map(t => `<span class="tag tag-p">${t}</span>`).join('')}${(p.certs || []).map(c => `<span class="tag tag-a">🏅 ${c}</span>`).join('')}</div>
      </div>
      <div style="text-align:right">
        <div style="font-family:'Playfair Display',serif;font-size:1.4rem;font-weight:800;color:var(--teal)">${formatCurrency(p.budget)}</div>
        <div style="font-size:.74rem;color:var(--muted)">${p.budgetType}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:.5rem;margin-bottom:1rem">
      ${[['⏱','Duration',p.duration],['📊','Level',p.level],['📍','Location',p.location],['📅','Deadline',p.deadline||'Open']].map(([ic,lb,v]) =>
        `<div style="background:var(--surface2);border-radius:8px;padding:.5rem .7rem;border:1.5px solid var(--border)"><div style="font-size:.67rem;color:var(--muted);margin-bottom:.15rem">${ic} ${lb}</div><div style="font-size:.8rem;font-weight:600">${v}</div></div>`
      ).join('')}
    </div>
    <p style="font-size:.85rem;color:var(--muted);line-height:1.72;margin-bottom:1rem">${p.desc}</p>
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem">
      <span style="font-size:.79rem;color:var(--muted)">${(p.bids || []).length} bids · ${p.views || 0} views</span>
      ${canBid ? (myBid ? `<span class="tag tag-g" style="padding:.4rem .8rem">✓ Already bid</span>` : `<button class="btn btn-primary btn-lg" onclick="closeModal('projectModal');openBidModal('${p.id}')">Place Your Bid →</button>`) : ''}
      ${user?.role === 'client' ? `<button class="btn btn-outline btn-md" onclick="closeModal('projectModal');openProjectBids('${p.id}')">View Bids (${(p.bids||[]).length})</button>` : ''}
    </div>`;
  showModal('projectModal');
}

function openTalentModal(tid) {
  const t = APP.talent.find(x => x.id === tid); if (!t) return;
  document.getElementById('talentModalTitle').textContent = t.name;
  document.getElementById('talentModalBody').innerHTML = `
    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1rem">
      <div class="avatar-lg" style="background:${t.color || 'var(--p600)'}">${t.initials}</div>
      <div>
        <div style="font-size:.95rem;font-weight:700">${t.title}</div>
        <div style="font-size:.8rem;color:var(--muted)">${t.country} · ${formatCurrency(t.rate)}/hr</div>
        <div class="card-rating" style="margin-top:.2rem">★ ${t.rating || '—'} · ${t.jobs} jobs</div>
      </div>
    </div>
    ${t.qualStatus === 'approved' ? `<div class="qualified-seal" style="display:inline-flex;margin-bottom:.875rem">🏅 Agave Qualified Consultant</div>` : ''}
    ${t.linkedinConnected ? `<div style="display:flex;align-items:center;gap:.5rem;font-size:.8rem;color:#0A66C2;margin-bottom:.875rem;background:#E8F0FD;padding:.4rem .75rem;border-radius:8px"><span style="font-weight:900">in</span> LinkedIn Verified Profile</div>` : ''}
    <p style="font-size:.85rem;color:var(--muted);line-height:1.65;margin-bottom:.875rem">${t.bio || ''}</p>
    <div class="tags" style="margin-bottom:.875rem">${(t.skills || []).map(s => `<span class="tag tag-p">${s}</span>`).join('')}</div>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">
      ${isClient() ? `<button class="btn btn-primary btn-md" onclick="openMsgToUser('${t.id}','${t.name}')">💬 Send Message</button>` : ''}
      <span class="tag ${t.available ? 'tag-g' : 'tag-r'}" style="padding:.4rem .8rem">${t.available ? '● Available' : '● Not Available'}</span>
    </div>`;
  showModal('talentModal');
}

function openProjectBids(pid) {
  const p = getProject(pid); if (!p) return;
  document.getElementById('reviewBidsTitle').textContent = `Bids — ${p.title}`;
  document.getElementById('reviewBidsBody').innerHTML = (p.bids || []).length ? (p.bids || []).map(b =>
    `<div class="incoming-bid">
      <div class="incoming-bid-header">
        <div class="avatar" style="background:var(--p600)">${(b.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
        <div style="flex:1"><div style="font-weight:700">${b.name}</div><div style="font-size:.74rem;color:var(--muted)">${b.delivery} · ${timeAgo(b.submittedAt)}</div></div>
        <div class="card-price">${formatCurrency(b.amount)}</div>
      </div>
      <div style="font-size:.82rem;color:var(--muted);line-height:1.65;margin-bottom:.75rem">${b.proposal}</div>
      <div class="incoming-bid-actions">
        <button class="btn btn-sm btn-success" onclick="respondBid('${pid}','${b.bidder}','accepted');closeModal('reviewBidsModal')">✓ Accept</button>
        <button class="btn btn-sm btn-outline" onclick="respondBid('${pid}','${b.bidder}','shortlisted')">⭐ Shortlist</button>
        <button class="btn btn-sm btn-danger"  onclick="respondBid('${pid}','${b.bidder}','declined')">✗ Decline</button>
      </div>
    </div>`
  ).join('') : `<p style="text-align:center;padding:2rem;color:var(--muted)">No bids on this project yet.</p>`;
  showModal('reviewBidsModal');
}

/* ── BID SUBMISSION ────────────────────────────── */
function openBidModal(pid) {
  const user = getCurrentUser();
  if (!user || user.role !== 'freelancer') { toast('Sign in as a consultant to bid.', 'info'); return; }
  const p = getProject(pid); if (!p) return;
  currentBidProjId = pid;
  document.getElementById('bidProjectSummary').innerHTML = `<strong>${p.title}</strong><br>${p.flag || ''} ${p.company} · ${formatCurrency(p.budget)} · ${p.duration}`;
  document.getElementById('bidProposal').value = '';
  document.getElementById('bidAmount').value = '';
  document.getElementById('bidAttachment').value = '';
  document.getElementById('polishResult').style.display = 'none';
  showModal('bidModal');
}

function submitBid() {
  const user = getCurrentUser();
  const p = getProject(currentBidProjId);
  if (!user || !p) return;
  const amount = parseInt(document.getElementById('bidAmount').value);
  const delivery = document.getElementById('bidDelivery').value;
  const proposal = document.getElementById('bidProposal').value.trim();
  const attach = document.getElementById('bidAttachment').value.trim();
  if (!amount || amount <= 0) { toast('Please enter a valid bid amount.', 'info'); return; }
  if (!proposal) { toast('Please write a cover letter.', 'info'); return; }
  if (p.bids?.find(b => b.bidder === user.id)) { toast('You already bid on this project.', 'info'); closeModal('bidModal'); return; }

  const bid = { bidder: user.id, name: user.name, amount, delivery, proposal, attachment: attach, status: 'pending', submittedAt: new Date().toISOString() };
  const pi = APP.projects.findIndex(x => x.id === currentBidProjId);
  if (pi >= 0) { APP.projects[pi].bids = APP.projects[pi].bids || []; APP.projects[pi].bids.push(bid); }
  user.bids = user.bids || [];
  user.bids.unshift({ pid: currentBidProjId, projectTitle: p.title, company: p.company, amount, delivery, status: 'pending', submittedAt: new Date().toISOString() });
  saveDB();
  closeModal('bidModal');
  renderBidsList();
  renderHomeProjects();
  toast(lang === 'es' ? '✅ ¡Oferta enviada exitosamente!' : '✅ Bid submitted successfully!');
}

function respondBid(projectId, bidderId, newStatus) {
  const pi = APP.projects.findIndex(p => p.id === projectId);
  if (pi < 0) return;
  const bi = APP.projects[pi].bids?.findIndex(b => b.bidder === bidderId);
  if (bi >= 0) APP.projects[pi].bids[bi].status = newStatus;
  const bidder = APP.users[bidderId];
  if (bidder?.bids) { const ub = bidder.bids.find(b => b.pid === projectId); if (ub) ub.status = newStatus; }
  if (newStatus === 'accepted') createMessageThread(getCurrentUser().id, bidderId, projectId);
  saveDB();
  renderClientProfile(getCurrentUser());
  toast({ accepted: '🎉 Bid accepted! A message thread has been created.', shortlisted: '⭐ Bid shortlisted!', declined: 'Bid declined.' }[newStatus] || 'Updated.');
}

/* ── POST PROJECT ──────────────────────────────── */
function postProject() {
  const user = getCurrentUser();
  if (!user || user.role !== 'client') { toast('Only clients can post projects.', 'info'); return; }
  const title = document.getElementById('pTitle').value.trim();
  const cat = document.getElementById('pCat').value;
  const desc = document.getElementById('pDesc').value.trim();
  const budget = parseInt(document.getElementById('pBudget').value);
  if (!title) { toast('Project title is required.', 'info'); return; }
  if (!cat) { toast('Please select a category.', 'info'); return; }
  if (!desc) { toast('Please add a project description.', 'info'); return; }
  if (!budget || budget <= 0) { toast('Please enter a valid budget.', 'info'); return; }
  const certs = Array.from(document.querySelectorAll('#certChecks input:checked')).map(c => c.value);
  const tags = document.getElementById('pSkills').value.split(',').map(s => s.trim()).filter(Boolean);
  APP.projects.unshift({
    id: generateId('p'), title, category: cat, desc, budget,
    budgetType: document.getElementById('pBudgetType').value,
    duration: document.getElementById('pDuration').value,
    level: document.getElementById('pLevel').value,
    location: document.getElementById('pLocation').value,
    deadline: document.getElementById('pDeadline').value || '',
    tags, certs, company: user.company || user.name,
    flag: getFlagForCountry(user.country),
    postedBy: user.id, postedAt: new Date().toISOString(),
    status: 'open', bids: [], views: 0,
  });
  user.projectsPosted = (user.projectsPosted || 0) + 1;
  saveDB();
  ['pTitle', 'pDesc', 'pBudget', 'pSkills', 'pDeadline'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  document.querySelectorAll('#certChecks input').forEach(c => c.checked = false);
  const aer = document.getElementById('aiEnhanceResult'); if (aer) aer.style.display = 'none';
  renderClientProjects(user); renderHomeProjects(); renderPageProjects();
  toast(lang === 'es' ? '✅ ¡Proyecto publicado en la red Agave!' : '✅ Project published to the Agave network!');
  clientTab(document.querySelectorAll('#clientTabs .tab')[2], 'cProjectsTab');
}

function closeProject(pid) {
  const pi = APP.projects.findIndex(p => p.id === pid);
  if (pi >= 0) { APP.projects[pi].status = 'closed'; saveDB(); renderClientProfile(getCurrentUser()); renderHomeProjects(); toast('Project closed.'); }
}

/* ── PROFILE EDITS ─────────────────────────────── */
function saveFreelancerProfile() {
  const user = getCurrentUser(); if (!user) return;
  user.name = document.getElementById('epName').value.trim() || user.name;
  user.title = document.getElementById('epTitle').value.trim() || user.title;
  user.rate = parseInt(document.getElementById('epRate').value) || user.rate;
  user.bio = document.getElementById('epBio').value.trim() || user.bio;
  user.linkedin = document.getElementById('epLinkedIn').value.trim();
  user.github = document.getElementById('epGithub').value.trim();
  const c = document.getElementById('epCountry').value; if (c) user.country = c;
  if (user.linkedin && !user.linkedinConnected) user.linkedinConnected = true;
  saveDB(); buildNav(); renderFreelancerProfile(user);
  closeModal('editProfileModal');
  toast(lang === 'es' ? '✅ ¡Perfil actualizado!' : '✅ Profile updated!');
}

function saveClientProfile() {
  const user = getCurrentUser(); if (!user) return;
  user.name = document.getElementById('ecName').value.trim() || user.name;
  user.company = document.getElementById('ecCompany').value.trim() || user.company;
  user.industry = document.getElementById('ecIndustry').value.trim();
  user.website = document.getElementById('ecWebsite').value.trim();
  const s = document.getElementById('ecSize').value; if (s) user.companySize = s;
  saveDB(); buildNav(); renderClientProfile(user);
  closeModal('editClientModal');
  toast(lang === 'es' ? '✅ ¡Perfil actualizado!' : '✅ Profile updated!');
}

function toggleAvailability() {
  const user = getCurrentUser(); if (!user) return;
  user.available = document.getElementById('availToggle').checked;
  saveDB(); renderFreelancerProfile(user);
}

/* ── SKILLS & CERTS ────────────────────────────── */
function addSkill() {
  const user = getCurrentUser();
  const name = document.getElementById('newSkillName').value.trim();
  if (!name || !user) { toast('Please enter a skill name.', 'info'); return; }
  if ((user.skills || []).find(s => s.name.toLowerCase() === name.toLowerCase())) { toast('Skill already added.', 'info'); return; }
  user.skills = user.skills || [];
  user.skills.push({ name, pct: parseInt(document.getElementById('skillPct').value), cat: document.getElementById('newSkillCat').value });
  saveDB(); renderFreelancerProfile(user);
  closeModal('addSkillModal');
  document.getElementById('newSkillName').value = '';
  toast(lang === 'es' ? '✅ ¡Habilidad agregada!' : '✅ Skill added!');
}

function removeSkill(skillName) {
  const user = getCurrentUser(); if (!user) return;
  user.skills = (user.skills || []).filter(s => s.name !== skillName);
  saveDB(); renderFreelancerProfile(user);
  toast('Skill removed.');
}

function addCertification() {
  const user = getCurrentUser();
  const name = document.getElementById('newCertName').value.trim();
  if (!name || !user) { toast('Please enter a certification name.', 'info'); return; }
  const issuer = document.getElementById('newCertIssuer').value;
  const certColors = { Salesforce: '#0A66C2', 'Amazon (AWS)': '#F59E0B', 'Google Cloud': '#34D399', 'Microsoft Azure': '#60A5FA', Databricks: '#EF4444', Snowflake: '#8B5CF6', HashiCorp: '#7C3AED', Other: '#888' };
  user.certs = user.certs || [];
  user.certs.push({ name, issuer, color: certColors[issuer] || '#888', issued: document.getElementById('newCertIssued').value, expiry: document.getElementById('newCertExpiry').value, url: document.getElementById('newCertUrl').value.trim() });
  saveDB(); renderFreelancerProfile(user);
  closeModal('addCertModal');
  ['newCertName', 'newCertIssued', 'newCertExpiry', 'newCertUrl'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  toast(lang === 'es' ? '✅ ¡Certificación agregada!' : '✅ Certification added!');
}

function addPortfolioItem() {
  const user = getCurrentUser();
  const title = document.getElementById('portTitle').value.trim();
  if (!title || !user) { toast('Please enter a project title.', 'info'); return; }
  user.portfolio = user.portfolio || [];
  user.portfolio.unshift({
    id: generateId('port'), title,
    desc: document.getElementById('portDesc').value.trim(),
    cat: document.getElementById('portCat').value,
    value: parseInt(document.getElementById('portValue').value) || 0,
    skills: document.getElementById('portSkills').value.split(',').map(s => s.trim()).filter(Boolean),
    client: document.getElementById('portClient').value.trim(),
    url: document.getElementById('portUrl').value.trim(),
  });
  user.jobsCompleted = (user.jobsCompleted || 0) + 1;
  saveDB(); renderFreelancerProfile(user);
  closeModal('addPortfolioModal');
  ['portTitle', 'portDesc', 'portValue', 'portSkills', 'portClient', 'portUrl'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  toast(lang === 'es' ? '✅ ¡Proyecto agregado!' : '✅ Portfolio project added!');
}

/* ── LINKEDIN ──────────────────────────────────── */
function connectLinkedIn() {
  const user = getCurrentUser(); if (!user) return;
  const url = document.getElementById('liUrl').value.trim();
  const name = document.getElementById('liName').value.trim();
  if (!url) { toast('Please enter your LinkedIn URL.', 'info'); return; }
  user.linkedin = url;
  user.linkedinConnected = true;
  if (name) user.name = name;
  saveDB();
  closeModal('linkedinModal');
  renderFreelancerProfile(user);
  toast('🔗 LinkedIn connected! Profile enriched.');
  // Trigger AI import simulation
  setTimeout(() => aiImportLinkedIn(user), 800);
}

async function aiImportLinkedIn(user) {
  if (!user.linkedin) return;
  try {
    const prompt = `You are a profile parser for Agave TechGig, a premium LATAM tech talent platform.

A consultant has connected their LinkedIn: ${user.linkedin}
Their current title: ${user.title}
Their country: ${user.country}

Based on a typical LATAM tech professional with this profile, suggest 3 additional skills to add and 1 short bio improvement (max 2 sentences).

Return ONLY valid JSON (no markdown):
{"skills":[{"name":"Skill Name","pct":80,"cat":"salesforce"}],"bio":"Improved bio text here."}`;

    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 300, messages: [{ role: 'user', content: prompt }] })
    });
    const data = await resp.json();
    const text = data.content?.[0]?.text || '';
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
    if (parsed.skills) {
      parsed.skills.forEach(s => { if (!user.skills.find(x => x.name === s.name)) user.skills.push(s); });
    }
    if (parsed.bio) user.bio = parsed.bio;
    saveDB();
    renderFreelancerProfile(user);
    toast('✦ AI imported skills from your LinkedIn!', 'info');
  } catch (e) { /* silent fail */ }
}

function showTalentFinder() {
  const area = document.getElementById('aiTalentFinderArea');
  if (!area) return;
  area.innerHTML = `<div class="ai-tool-card" style="margin-bottom:1rem">
    <div class="ai-tool-header">
      <div class="ai-pulse"></div>
      <div><h3>✦ AI Talent Finder</h3><p>Describe what you need — Claude finds best-matched pre-qualified consultants</p></div>
    </div>
    <textarea class="fc" id="aiTalentQueryPage" rows="2" placeholder="e.g. Salesforce CTA with CPQ, LATAM timezone, ~$180/hr, available now"></textarea>
    <button class="btn btn-ai btn-md" onclick="runTalentFinderPage()" style="margin-top:.6rem">✦ Find Matching Talent</button>
  </div>
  <div id="aiTalentResultsPage"></div>`;
}

/* ── MESSAGES ──────────────────────────────────── */
function renderMessages() {
  const sidebar = document.getElementById('msgSidebar');
  if (!sidebar) return;
  const user = getCurrentUser();
  const threads = Object.values(APP.messages || {}).filter(t => t.participants?.includes(user.id));
  sidebar.innerHTML = threads.length ? threads.map(t => {
    const otherId = t.participants?.find(id => id !== user.id);
    const other = APP.users[otherId] || { name: 'User' };
    const last = t.msgs?.[t.msgs.length - 1];
    return `<div class="msg-thread-item" onclick="openThread('${t.id}')">
      <div class="avatar" style="background:var(--p600);width:30px;height:30px;font-size:.65rem">${(other.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
      <div style="flex:1;overflow:hidden">
        <div style="font-size:.83rem;font-weight:600">${other.name}</div>
        <div style="font-size:.72rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last?.text?.slice(0, 40) || '…'}</div>
      </div>
    </div>`;
  }).join('') : `<div style="padding:1.5rem;text-align:center;color:var(--muted);font-size:.82rem">No conversations yet.</div>`;
}

function openThread(tid) {
  const thread = APP.messages[tid]; if (!thread) return;
  const user = getCurrentUser();
  const msgMain = document.getElementById('msgMain');
  msgMain.innerHTML = `<div class="msg-body">
    <div class="msg-messages" id="msgMsgs">${(thread.msgs || []).map(m =>
      `<div class="msg-bubble ${m.from === user.id ? 'sent' : 'recv'}">${m.text}</div>`
    ).join('')}</div>
    <div class="msg-compose">
      <input class="fc" id="msgInput" placeholder="Type a message…" onkeydown="if(event.key==='Enter')sendThreadMsg('${tid}')">
      <button class="btn btn-primary btn-sm" onclick="sendThreadMsg('${tid}')">Send</button>
    </div>
  </div>`;
  const msgs = document.getElementById('msgMsgs');
  if (msgs) msgs.scrollTop = 9999;
}

function sendThreadMsg(tid) {
  const input = document.getElementById('msgInput');
  const text = input?.value?.trim();
  if (!text || !APP.messages[tid]) return;
  const user = getCurrentUser();
  APP.messages[tid].msgs = APP.messages[tid].msgs || [];
  APP.messages[tid].msgs.push({ from: user.id, text, at: new Date().toISOString() });
  saveDB();
  openThread(tid);
  renderMessages();
}

function createMessageThread(clientId, freelancerId, projectId) {
  const p = getProject(projectId);
  const tid = [clientId, freelancerId, projectId].join('_');
  if (!APP.messages[tid]) {
    APP.messages[tid] = {
      id: tid, participants: [clientId, freelancerId], projectId,
      msgs: [{ from: 'system', text: `Bid accepted for "${p?.title || 'the project'}". You can now message each other here.`, at: new Date().toISOString() }],
    };
    saveDB();
  }
}

function openMessage(projectId, bidderId) {
  const user = getCurrentUser();
  let otherId = bidderId;
  if (!otherId && user.role === 'freelancer') otherId = getProject(projectId)?.postedBy;
  if (!otherId) return;
  const ids = [user.id, otherId].sort();
  const tid = ids.join('_') + '_' + projectId;
  if (!APP.messages[tid]) {
    APP.messages[tid] = { id: tid, participants: [user.id, otherId], projectId, msgs: [] };
    saveDB();
  }
  showPage('messages');
  setTimeout(() => openThread(tid), 100);
}

function openMsgToUser(userId, userName) {
  const user = getCurrentUser(); if (!user) return;
  document.getElementById('newMsgTitle').textContent = `Message ${userName}`;
  document.getElementById('newMsgText').value = '';
  document.getElementById('newMsgModal').dataset.targetUser = userId;
  showModal('newMsgModal');
}

function sendMsg() {
  const user = getCurrentUser();
  const targetId = document.getElementById('newMsgModal').dataset.targetUser;
  const text = document.getElementById('newMsgText').value.trim();
  if (!text || !targetId) return;
  const tid = [user.id, targetId].sort().join('_') + '_direct';
  if (!APP.messages[tid]) APP.messages[tid] = { id: tid, participants: [user.id, targetId], msgs: [] };
  APP.messages[tid].msgs.push({ from: user.id, text, at: new Date().toISOString() });
  saveDB();
  closeModal('newMsgModal');
  renderMessages();
  toast('✅ Message sent!');
}

/* ── TABS ──────────────────────────────────────── */
function profTab(el, tabId) {
  document.querySelectorAll('#profTabs .tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  ['skillsTab', 'certsTab', 'portfolioTab', 'bidsTab', 'reviewsTab'].forEach(id => {
    const e = document.getElementById(id); if (e) e.style.display = 'none';
  });
  const t = document.getElementById(tabId); if (t) t.style.display = 'block';
}

function clientTab(el, tabId) {
  document.querySelectorAll('#clientTabs .tab').forEach(t => t.classList.remove('active'));
  if (el) el.classList.add('active');
  ['cDashTab', 'cPostTab', 'cProjectsTab', 'cBidsTab', 'cAITab'].forEach(id => {
    const e = document.getElementById(id); if (e) e.style.display = 'none';
  });
  const t = document.getElementById(tabId); if (t) t.style.display = 'block';
}

/* ── SEARCH ────────────────────────────────────── */
function doSearch() {
  const q = document.getElementById('srchQ').value.toLowerCase().trim();
  const cat = document.getElementById('srchCat').value;
  const type = document.getElementById('srchType').value;

  if (!type || type === 'projects') {
    showPage('projects');
    projPageFilter = cat || 'all';
    let results = APP.projects.filter(p => p.status === 'open');
    if (cat) results = results.filter(p => p.category === cat);
    if (q) results = results.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.desc || '').toLowerCase().includes(q) ||
      (p.tags || []).some(t => t.toLowerCase().includes(q))
    );
    const grid = document.getElementById('pageProjectGrid');
    if (grid) grid.innerHTML = results.map(p => makeProjectCard(p)).join('') ||
      `<div style="color:var(--muted);font-size:.85rem;grid-column:1/-1;padding:2rem;text-align:center">No projects match "${q}"</div>`;
  } else {
    showPage('talent');
    let results = APP.talent;
    if (q) results = results.filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.title || '').toLowerCase().includes(q) ||
      (t.skills || []).some(s => s.toLowerCase().includes(q))
    );
    const grid = document.getElementById('pageTalentGrid');
    if (grid) grid.innerHTML = results.map(t => makeTalentCard(t)).join('') ||
      `<div style="color:var(--muted);font-size:.85rem;grid-column:1/-1;padding:2rem;text-align:center">No talent matches "${q}"</div>`;
  }
}

/* ── LANGUAGE ──────────────────────────────────── */
const STRINGS = {
  en: {
    heroH1: '<em>Elite Tech Talent,</em><br>Curated for the World',
    heroP: 'Salesforce · AWS · AI/ML · Data Engineering<br>Every consultant is personally qualified. Every project is a perfect match.',
    hs1: 'Vetted Experts', hs2: 'Active Projects', hs3: 'Countries', hs4: 'Placed',
    featProjH: 'Featured Projects', topTalentH: 'Top Talent',
    aiBannerSub: 'Let AI surface the best projects based on your verified skills & certifications',
    processTitle: 'The Agave Standard', valueSub: 'We earn when you succeed.',
    ps1t: 'Apply & Get Invited', ps2t: 'Qualification Interview', ps3t: 'Rate Negotiation', ps4t: 'Match & Deploy', ps5t: 'Ongoing Support',
    ps1d: 'Consultants apply or receive an invitation. Our team reviews every profile.',
    ps2d: 'We personally meet every candidate — English proficiency, technical depth, real-world experience.',
    ps3d: 'We negotiate pre-rated, best-in-market hourly rates on your behalf.',
    ps4d: 'AI-powered matching connects qualified consultants with the right projects.',
    ps5d: 'We stay involved throughout. Performance tracking and renewal support included.',
    vcTitle1: 'For Consultants', vcTitle2: 'For Companies', vcTitle3: 'Our Business Model',
  },
  es: {
    heroH1: '<em>Talento Tech de Élite,</em><br>Curado para el Mundo',
    heroP: 'Salesforce · AWS · IA/ML · Ingeniería de Datos<br>Cada consultor es calificado personalmente. Cada proyecto es el match perfecto.',
    hs1: 'Expertos Verificados', hs2: 'Proyectos Activos', hs3: 'Países', hs4: 'Colocados',
    featProjH: 'Proyectos Destacados', topTalentH: 'Talento Destacado',
    aiBannerSub: 'La IA encuentra los mejores proyectos según tus habilidades verificadas',
    processTitle: 'El Estándar Agave', valueSub: 'Ganamos cuando tú ganas.',
    ps1t: 'Aplica y Recibe Invitación', ps2t: 'Entrevista de Calificación', ps3t: 'Negociación de Tarifa', ps4t: 'Match y Despliegue', ps5t: 'Soporte Continuo',
    ps1d: 'Los consultores aplican o reciben invitación. Nuestro equipo revisa cada perfil.',
    ps2d: 'Nos reunimos personalmente con cada candidato — inglés, profundidad técnica y experiencia real.',
    ps3d: 'Negociamos tarifas pre-acordadas y las mejores del mercado en tu nombre.',
    ps4d: 'El matching con IA conecta consultores calificados con los proyectos correctos.',
    ps5d: 'Nos mantenemos involucrados durante todo el compromiso. Soporte incluido.',
    vcTitle1: 'Para Consultores', vcTitle2: 'Para Empresas', vcTitle3: 'Nuestro Modelo de Negocio',
  }
};

function applyLang(l) {
  const s = STRINGS[l];
  Object.keys(s).forEach(k => {
    const el = document.getElementById(k);
    if (!el) return;
    if (el.tagName === 'INPUT') el.placeholder = s[k];
    else el.innerHTML = s[k];
  });
}

function setLang(l) {
  lang = l;
  document.getElementById('lEN').classList.toggle('active', l === 'en');
  document.getElementById('lES').classList.toggle('active', l === 'es');
  applyLang(l);
  buildNav();
  renderAll();
}

/* ── AI FUNCTIONS ──────────────────────────────── */
async function callClaude(prompt, maxTokens = 700) {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] })
  });
  const data = await resp.json();
  if (data.error) throw new Error(data.error.message);
  return data.content?.[0]?.text || '';
}
function parseJSON(text) { try { return JSON.parse(text.replace(/```json|```/g, '').trim()); } catch(e) { return null; } }
function thinkingHTML(msg) { return `<div class="thinking"><div class="think-dots"><span></span><span></span><span></span></div>${msg}</div>`; }

async function runAIMatch() {
  const btn = document.getElementById('aiMatchBtn');
  const area = document.getElementById('aiMatchResults');
  const user = getCurrentUser();
  if (!user || user.role !== 'freelancer') { toast('Sign in as a consultant to use AI matching.', 'info'); return; }
  btn.disabled = true; btn.textContent = '…Matching';
  area.innerHTML = thinkingHTML(lang === 'es' ? 'Claude está analizando tu perfil…' : 'Claude is analyzing your profile and finding best-fit projects…');
  const skillList = (user.skills || []).map(s => `${s.name} (${s.pct}%)`).join(', ');
  const certList = (user.certs || []).map(c => c.name).join(', ');
  const projList = APP.projects.filter(p => p.status === 'open').map(p => `[${p.id}] "${p.title}" (${p.category}) Budget: $${p.budget}, Tags: ${(p.tags||[]).join(',')}, Level: ${p.level}. ${(p.desc||'').slice(0,100)}`).join('\n');
  try {
    const text = await callClaude(`You are an expert tech talent matching AI for Agave TechGig, an exclusive LATAM platform.\n\nFreelancer: ${user.name}, ${user.title}, Skills: ${skillList}, Certs: ${certList || 'none'}, Rate: $${user.rate}/hr, Country: ${user.country}\n\nProjects:\n${projList}\n\nReturn ONLY JSON array of top 3 best-fit projects:\n[{"id":"p1","score":94,"reason":"2-sentence why this is a great fit","highlight":"key matching factor","tip":"one strategic tip to win this bid"}]`, 600);
    const matches = parseJSON(text);
    if (!matches?.length) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem;padding:.5rem">Could not parse matches. Try again.</div>`; btn.disabled = false; btn.textContent = lang === 'es' ? 'Buscar Matches' : 'Find My Best Matches'; return; }
    area.innerHTML = `<div class="ai-results-grid">${matches.map(m => {
      const p = getProject(m.id); if (!p) return '';
      return `<div class="ai-match-card"><div class="ai-score-badge">${m.score}% match</div>
        <div style="font-size:.88rem;font-weight:700;margin-bottom:.25rem;padding-right:65px">${p.title}</div>
        <div style="font-size:.73rem;color:var(--muted);margin-bottom:.5rem">${p.flag||''} ${p.company} · ${formatCurrency(p.budget)}</div>
        <div class="ai-reasoning">${m.reason}</div>
        ${m.tip ? `<div class="ai-tip">💡 ${m.tip}</div>` : ''}
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:.65rem">
          <span class="tag tag-p" style="font-size:.66rem">✦ ${m.highlight}</span>
          <button class="btn btn-sm btn-primary" onclick="openBidModal('${p.id}')" style="font-size:.72rem">${lang==='es'?'Ofertar':'Bid Now'}</button>
        </div></div>`;
    }).join('')}</div>`;
  } catch(e) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem;padding:.5rem">AI matching unavailable. Check connection and try again.</div>`; }
  btn.disabled = false; btn.textContent = lang === 'es' ? 'Buscar Matches' : 'Find My Best Matches';
}

async function runAIProjectRec() {
  const user = getCurrentUser();
  if (!user || user.role !== 'freelancer') { toast('Consultants only.', 'info'); return; }
  const area = document.getElementById('aiProjRecResults'); if (!area) return;
  area.innerHTML = thinkingHTML('Claude is selecting the best projects for your profile…');
  const skillList = (user.skills || []).map(s => s.name).join(', ') || 'general tech skills';
  const projList = APP.projects.filter(p => p.status === 'open').map(p => `[${p.id}] "${p.title}" (${p.category}) Budget:$${p.budget} Level:${p.level}. ${(p.desc||'').slice(0,80)}`).join('\n');
  try {
    const text = await callClaude(`Career advisor for Agave TechGig LATAM.\nFreelancer: ${user.name}, ${user.title}. Skills: ${skillList}. Certs: ${(user.certs||[]).map(c=>c.name).join(',')||'none'}. Rate: $${user.rate}/hr.\nProjects:\n${projList}\nReturn ONLY JSON array of top 3 recommended projects:\n[{"id":"p1","score":91,"reason":"Why ideal for this freelancer","tip":"How to win this project"}]`, 500);
    const matches = parseJSON(text);
    if (!matches?.length) { area.innerHTML = ''; return; }
    area.innerHTML = `<div style="font-size:.8rem;color:var(--p600);font-weight:700;margin-bottom:.6rem;margin-top:.5rem">✦ AI Picks for You</div><div class="ai-results-grid" style="margin-bottom:1.25rem">${matches.map(m => {
      const p = getProject(m.id); if (!p) return '';
      return `<div class="ai-match-card"><div class="ai-score-badge">${m.score}% fit</div>
        <div style="font-size:.88rem;font-weight:700;padding-right:60px;margin-bottom:.25rem">${p.title}</div>
        <div style="font-size:.73rem;color:var(--muted);margin-bottom:.5rem">${formatCurrency(p.budget)} · ${p.duration}</div>
        <div class="ai-reasoning">${m.reason}</div>
        ${m.tip ? `<div class="ai-tip">💡 ${m.tip}</div>` : ''}
        <div style="text-align:right;margin-top:.6rem"><button class="btn btn-sm btn-primary" onclick="openBidModal('${p.id}')" style="font-size:.72rem">${lang==='es'?'Ofertar':'Bid Now'}</button></div>
      </div>`;
    }).join('')}</div>`;
  } catch(e) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem">AI unavailable. Try again.</div>`; }
}

async function runTalentFinder() {
  const btn = document.getElementById('talentFinderBtn');
  const area = document.getElementById('aiTalentResults');
  const q = document.getElementById('aiTalentQuery')?.value?.trim();
  if (!q) { toast('Describe what you need first.', 'info'); return; }
  btn.disabled = true; btn.textContent = '…Searching';
  area.innerHTML = thinkingHTML(lang === 'es' ? 'Claude está buscando el mejor talento…' : 'Claude is finding the best talent for your needs…');
  const talentList = APP.talent.map(t => `[${t.id}] ${t.name} (${t.title}): Skills:${t.skills?.join(',')}. Rate:$${t.rate}/hr. Rating:${t.rating}. Available:${t.available}. Qualified:${t.qualStatus}. ${(t.bio||'').slice(0,80)}`).join('\n');
  try {
    const text = await callClaude(`Expert talent-matching AI for Agave TechGig — exclusive LATAM platform. All talent is pre-qualified.\n\nClient request: "${q}"\n\nTalent pool:\n${talentList}\n\nReturn ONLY JSON array of top 3 best matches:\n[{"id":"t1","score":94,"reason":"2-sentence why ideal","highlight":"key strength","concern":"any gap to address or empty string"}]`, 600);
    const matches = parseJSON(text);
    if (!matches?.length) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem">No matches found. Try rephrasing.</div>`; btn.disabled = false; btn.textContent = '✦ Find Best Talent'; return; }
    area.innerHTML = `<div class="ai-results-grid">${matches.map(m => {
      const t = APP.talent.find(x => x.id === m.id); if (!t) return '';
      return `<div class="ai-match-card"><div class="ai-score-badge">${m.score}%</div>
        <div style="display:flex;align-items:center;gap:.5rem;padding-right:60px;margin-bottom:.5rem">
          <div class="avatar" style="background:${t.color};width:30px;height:30px;font-size:.65rem">${t.initials}</div>
          <div><div style="font-size:.88rem;font-weight:700">${t.name}</div><div style="font-size:.72rem;color:var(--muted)">${t.country} · $${t.rate}/hr · ★ ${t.rating}</div></div>
        </div>
        <div class="ai-reasoning">${m.reason}</div>
        ${m.concern ? `<div style="background:var(--gold-l);border:1px solid rgba(180,83,9,.14);border-radius:7px;padding:.5rem .65rem;margin-top:.5rem;font-size:.75rem;color:var(--gold)">⚠️ ${m.concern}</div>` : ''}
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:.65rem">
          <span class="tag tag-p" style="font-size:.66rem">✦ ${m.highlight}</span>
          <button class="btn btn-sm btn-primary" style="font-size:.72rem" onclick="openMsgToUser('${t.id}','${t.name}')">${lang==='es'?'Contactar':'Contact'}</button>
        </div>
      </div>`;
    }).join('')}</div>`;
  } catch(e) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem">AI unavailable. Try again.</div>`; }
  btn.disabled = false; btn.textContent = '✦ Find Best Talent';
}

async function runTalentFinderPage() {
  const q = document.getElementById('aiTalentQueryPage')?.value?.trim();
  const area = document.getElementById('aiTalentResultsPage');
  if (!q || !area) return;
  area.innerHTML = thinkingHTML('Claude is finding your best matches…');
  const talentList = APP.talent.map(t => `[${t.id}] ${t.name} (${t.title}): ${t.skills?.join(',')}. $${t.rate}/hr. Available:${t.available}.`).join('\n');
  try {
    const text = await callClaude(`Match this request to pre-qualified talent: "${q}"\n\nTalent:\n${talentList}\n\nReturn ONLY JSON: [{"id":"t1","score":90,"reason":"why ideal","highlight":"key strength"}]`, 400);
    const matches = parseJSON(text);
    if (!matches?.length) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem">No matches found.</div>`; return; }
    area.innerHTML = `<div class="ai-results-grid">${matches.map(m => {
      const t = APP.talent.find(x => x.id === m.id); if (!t) return '';
      return `<div class="ai-match-card"><div class="ai-score-badge">${m.score}%</div>
        <div style="display:flex;align-items:center;gap:.5rem;padding-right:55px;margin-bottom:.4rem">
          <div class="avatar" style="background:${t.color};width:28px;height:28px;font-size:.62rem">${t.initials}</div>
          <div><div style="font-size:.85rem;font-weight:700">${t.name}</div><div style="font-size:.72rem;color:var(--muted)">$${t.rate}/hr · ★ ${t.rating}</div></div>
        </div>
        <div class="ai-reasoning">${m.reason}</div>
        <div style="display:flex;justify-content:space-between;margin-top:.6rem;align-items:center">
          <span class="tag tag-p" style="font-size:.66rem">✦ ${m.highlight}</span>
          <button class="btn btn-sm btn-primary" style="font-size:.72rem" onclick="openMsgToUser('${t.id}','${t.name}')">${lang==='es'?'Contactar':'Contact'}</button>
        </div>
      </div>`;
    }).join('')}</div>`;
  } catch(e) { area.innerHTML = `<div style="color:var(--muted);font-size:.82rem">AI unavailable.</div>`; }
}

async function aiPolishProposal() {
  const btn = document.getElementById('polishBtn');
  const result = document.getElementById('polishResult');
  const prop = document.getElementById('bidProposal').value.trim();
  const user = getCurrentUser();
  if (!currentBidProjId) return;
  const p = getProject(currentBidProjId); if (!p) return;
  btn.disabled = true; btn.textContent = '…Polishing';
  result.style.display = 'block'; result.textContent = lang === 'es' ? 'Claude está mejorando tu propuesta…' : 'Claude is improving your proposal…';
  const skillList = (user?.skills || []).map(s => s.name).join(', ');
  const certList = (user?.certs || []).map(c => c.name).join(', ');
  try {
    const improved = await callClaude(`Professional proposal writer for Agave TechGig, a premium LATAM platform.\n\nProject: "${p.title}"\nDesc: ${p.desc}\nBudget: $${p.budget} | Duration: ${p.duration} | Level: ${p.level}\n\nConsultant: ${user?.name} — ${user?.title}\nSkills: ${skillList || 'tech skills'}\nCerts: ${certList || 'none'}\nRate: $${user?.rate}/hr\n\n${prop ? `Draft: "${prop}"` : '[No draft — write from scratch]'}\n\nWrite an improved, professional 4-5 sentence proposal in ${lang === 'es' ? 'Spanish' : 'English'} that opens with relevance, highlights key skills/certs, and proposes a clear approach. Return ONLY the proposal text.`, 400);
    result.textContent = improved;
    document.getElementById('bidProposal').value = improved;
    toast('✅ Proposal improved!');
  } catch(e) { result.textContent = 'AI unavailable. Try again.'; }
  btn.disabled = false; btn.textContent = lang === 'es' ? '✦ IA Mejora Propuesta' : '✦ AI Polish Proposal';
}

async function aiEnhanceProjectDesc() {
  const btn = document.getElementById('aiEnhanceBtn');
  const result = document.getElementById('aiEnhanceResult');
  const title = document.getElementById('pTitle').value.trim();
  if (!title) { toast('Add a project title first.', 'info'); return; }
  btn.disabled = true; btn.textContent = '…Enhancing';
  result.style.display = 'block'; result.textContent = 'Claude is enhancing your description…';
  try {
    const improved = await callClaude(`Write a compelling, detailed project description in ${lang === 'es' ? 'Spanish' : 'English'} (150-200 words) for Agave TechGig.\n\nTitle: ${title}\nCategory: ${document.getElementById('pCat').value}\nBudget: $${document.getElementById('pBudget').value || 'TBD'}\nSkills: ${document.getElementById('pSkills').value || 'TBD'}\nCurrent desc: "${document.getElementById('pDesc').value || 'Not written yet'}"\n\nInclude: goal, technical requirements, deliverables, experience level. Return ONLY the description text.`, 400);
    result.textContent = improved;
    document.getElementById('pDesc').value = improved;
    toast('✅ Description enhanced!');
  } catch(e) { result.textContent = 'AI unavailable. Try again.'; }
  btn.disabled = false; btn.textContent = '✦ AI Enhance Description';
}

async function aiGenerateDesc() {
  const btn = document.getElementById('aiDescBtn');
  const result = document.getElementById('aiDescResult');
  const input = document.getElementById('aiDescInput').value.trim();
  if (!input) { toast('Enter a rough idea first.', 'info'); return; }
  btn.disabled = true; btn.textContent = '…Generating';
  result.style.display = 'block'; result.textContent = 'Claude is writing your description…';
  try {
    const improved = await callClaude(`Write a professional project description in ${lang === 'es' ? 'Spanish' : 'English'} (150-200 words) for Agave TechGig based on this idea: "${input}". Include goal, tech requirements, deliverables, context. Return ONLY the description.`, 400);
    result.textContent = improved;
    toast('✅ Description generated!');
  } catch(e) { result.textContent = 'AI unavailable. Try again.'; }
  btn.disabled = false; btn.textContent = '✦ Generate Description';
}

async function runAIProfileReview() {
  const area = document.getElementById('aiProfileReviewResult');
  const user = getCurrentUser();
  if (!user || user.role !== 'freelancer') return;
  area.style.display = 'block'; area.textContent = 'Claude is reviewing your profile…';
  try {
    const review = await callClaude(`Career coach for Agave TechGig — premium LATAM tech talent platform.\n\nProfile:\n- Name: ${user.name}\n- Title: ${user.title}\n- Rate: $${user.rate}/hr\n- Skills: ${(user.skills||[]).map(s=>s.name+'('+s.pct+'%)').join(', ')||'none'}\n- Certs: ${(user.certs||[]).map(c=>c.name).join(', ')||'none'}\n- Portfolio: ${(user.portfolio||[]).length} projects\n- LinkedIn: ${user.linkedinConnected?'Connected':'Not connected'}\n- Qualification: ${user.qualStatus}\n\nGive a concise review in ${lang === 'es' ? 'Spanish' : 'English'} covering: strengths, top 2-3 improvements, suggested next certifications. Max 150 words. Be specific and encouraging.`, 350);
    area.textContent = review;
  } catch(e) { area.textContent = 'AI unavailable. Try again.'; }
}

/* ── TOAST ─────────────────────────────────────── */
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast${type === 'info' ? ' info' : type === 'error' ? ' error' : ''}`;
  el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}
