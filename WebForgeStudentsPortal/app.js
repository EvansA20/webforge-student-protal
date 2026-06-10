/* WebForge Students Portal frontend prototype (no backend). */

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

const STORAGE_KEY = 'wf_portal_state_v1';
const THEME_KEY = 'wf_portal_theme_v1';

const defaultState = () => ({
  signedIn: false,
  user: { name: 'Alex', email: 'alex@webforge.edu' },
  assignments: [
    { id: 'a1', title: 'Project Proposal', course: 'Web Development', due: 'Today • 5:00 PM', status: 'open' },
    { id: 'a2', title: 'SQL Practice Set', course: 'Database Systems', due: 'Tomorrow • 3:00 PM', status: 'open' },
    { id: 'a3', title: 'React Components Review', course: 'Frontend Engineering', due: 'Fri • 11:59 PM', status: 'done' },
  ],
  courses: [
    { id: 'c1', title: 'Web Development', desc: 'HTML, CSS, and modern JS foundations.', progress: 74, status: 'active', hours: 48 },
    { id: 'c2', title: 'Frontend Engineering', desc: 'UI architecture, components, and state.', progress: 62, status: 'active', hours: 36 },
    { id: 'c3', title: 'Database Systems', desc: 'SQL, indexing, normalization, and queries.', progress: 58, status: 'active', hours: 22 },
    { id: 'c4', title: 'Data Structures', desc: 'Core algorithms with practical problem sets.', progress: 100, status: 'completed', hours: 40 },
    { id: 'c5', title: 'Math for CS', desc: 'Discrete math essentials for engineering.', progress: 18, status: 'active', hours: 10 },
  ],
  timetable: {
    days: ['Mon','Tue','Wed','Thu','Fri'],
    slots: {
      Mon: [
        { time: '10:00 - 12:00', title: 'Web Development', detail: 'Lecture' },
        { time: '14:00 - 15:30', title: 'Database Systems', detail: 'Lab' },
      ],
      Tue: [
        { time: '10:00 - 11:30', title: 'Frontend Engineering', detail: 'Workshop' },
        { time: '13:00 - 14:00', title: 'Math for CS', detail: 'Tutorial' },
      ],
      Wed: [
        { time: '10:00 - 12:00', title: 'Data Structures', detail: 'Lecture' },
        { time: '14:00 - 16:00', title: 'Web Development', detail: 'Studio' },
      ],
      Thu: [
        { time: '10:00 - 11:30', title: 'Frontend Engineering', detail: 'Code Review' },
        { time: '12:30 - 14:00', title: 'Database Systems', detail: 'Seminar' },
      ],
      Fri: [
        { time: '10:00 - 11:00', title: 'Math for CS', detail: 'Problem Session' },
        { time: '11:30 - 13:00', title: 'Projects', detail: 'Mentoring' },
      ],
    }
  },
  announcements: [
    { id: 'n1', title: 'Welcome to WebForge!', message: 'Your portal is now live. Check assignments and course materials daily.', audience: 'all', createdAt: 'Today' },
    { id: 'n2', title: 'Office Hours', message: 'Weekly office hours are every Wednesday 2-4 PM. Drop in for help.', audience: 'all', createdAt: 'Yesterday' },
    { id: 'n3', title: 'Assignment 2 published', message: 'SQL Practice Set is available. Submit via the portal before Friday.', audience: 'course', createdAt: '2 days ago' },
  ]
});

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  }catch{
    return defaultState();
  }
}

function saveState(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toast(title, msg){
  const host = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<div class="t-title">${escapeHtml(title)}</div><div class="t-msg">${escapeHtml(msg)}</div>`;
  host.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'opacity .18s ease, transform .18s ease';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

function escapeHtml(s){
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','<')
    .replaceAll('>','>')
    .replaceAll('"','"')
    .replaceAll("'",'&#039;');
}

let state = loadState();

function setTheme(theme){
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  const icon = $('#themeToggle .icon');
  if(icon){ icon.textContent = theme === 'light' ? '☀' : '☾'; }
}

function applyThemeFromStorage(){
  const saved = localStorage.getItem(THEME_KEY);
  if(saved){ setTheme(saved); }
  else{
    // default to dark
    setTheme('dark');
  }
}

function renderAuth(){
  const auth = $('#authView');
  const isSignedIn = state.signedIn;
  auth.hidden = isSignedIn;
  // Toggle other views
  const views = $$('.view');
  for(const v of views){ v.hidden = !isSignedIn && v.id !== 'viewDashboard'; }
}

function setSignedIn(isSignedIn){
  state.signedIn = isSignedIn;
  saveState();
  renderAll();
}

function formatAudience(a){
  if(a === 'all') return 'All students';
  if(a === 'course') return 'Specific course';
  if(a === 'instructor') return 'Instructors';
  return a;
}

function renderDashboard(){
  $('#nextDeadline').textContent = state.assignments.find(a=>a.status==='open')?.title ?? 'No open items';
  $('#nextDeadlineMeta').textContent = state.assignments.find(a=>a.status==='open')
    ? `Due ${state.assignments.find(a=>a.status==='open').due} • ${state.assignments.find(a=>a.status==='open').course}`
    : 'You’re all caught up!';

  const activeCourses = state.courses.filter(c=>c.status==='active').length;
  $('#activeCourses').textContent = `${activeCourses} courses`;

  // faux weekly study time from progress
  const avg = state.courses.reduce((acc,c)=>acc + c.progress,0) / Math.max(1, state.courses.length);
  const minutes = Math.round(avg * 9); // deterministic
  const h = Math.floor(minutes/60);
  const m = minutes%60;
  $('#studyTime').textContent = `${h}h ${String(m).padStart(2,'0')}m`;

  $('#profileName').textContent = state.user?.name ?? 'Student';
  $('#assignmentBadge').textContent = String(state.assignments.filter(a=>a.status==='open').length);

  // streak/progress (faux)
  $('#streak').textContent = `${Math.max(1, Math.min(30, 3 + Math.floor(avg/10)))} days`;
  $('#progress').textContent = `${Math.round(avg)}%`;

  const recentAssignments = state.assignments
    .slice()
    .sort((a,b)=> (a.status==='open'?0:1) - (b.status==='open'?0:1))
    .slice(0,3);
  const ra = $('#recentAssignments');
  ra.innerHTML = '';
  for(const a of recentAssignments){
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <div class="item-top">
        <div>
          <div class="item-title">${escapeHtml(a.title)}</div>
          <div class="item-meta">${escapeHtml(a.course)} • ${escapeHtml(a.due)}</div>
        </div>
        <div class="status ${a.status==='done'?'done':'open'}" title="${a.status}">
          <span class="dot" aria-hidden="true"></span>
          <span>${a.status==='done'?'Done':'Open'}</span>
        </div>
      </div>
    `;
    ra.appendChild(el);
  }

  const recentAnnouncements = state.announcements.slice(0,3);
  const rn = $('#recentAnnouncements');
  rn.innerHTML = '';
  for(const n of recentAnnouncements){
    const el = document.createElement('div');
    el.className='item';
    el.innerHTML = `
      <div class="item-top">
        <div>
          <div class="item-title">${escapeHtml(n.title)}</div>
          <div class="item-meta">${escapeHtml(n.createdAt)} • ${escapeHtml(formatAudience(n.audience))}</div>
        </div>
        <a href="#" class="card-link" data-route="announcements" data-ann-id="${escapeHtml(n.id)}">Read</a>
      </div>
    `;
    rn.appendChild(el);
  }
}

function courseStatusPill(status){
  if(status==='active') return `<div class="pill pill-ok">Active</div>`;
  if(status==='completed') return `<div class="pill" style="border-color: rgba(47,227,154,.35); background: rgba(47,227,154,.10);">Completed</div>`;
  return `<div class="pill">${escapeHtml(status)}</div>`;
}

function renderCourses(){
  const grid = $('#coursesGrid');
  grid.innerHTML='';

  const filter = $('#viewCourses .seg-btn.active')?.dataset.filter ?? 'all';
  const list = state.courses.filter(c => {
    if(filter==='all') return true;
    if(filter==='active') return c.status==='active';
    if(filter==='completed') return c.status==='completed';
    return true;
  });

  for(const c of list){
    const el = document.createElement('div');
    el.className = 'card course-card';
    el.innerHTML = `
      <div class="course-top">
        <div>
          <div class="course-title">${escapeHtml(c.title)}</div>
          <div class="course-desc">${escapeHtml(c.desc)}</div>
        </div>
        ${courseStatusPill(c.status)}
      </div>

      <div class="mini-row">
        <div class="mini">
          <div class="k">Progress</div>
          <div class="v">${c.progress}%</div>
        </div>
        <div class="mini">
          <div class="k">Hours</div>
          <div class="v">${c.hours}</div>
        </div>
      </div>

      <div class="course-actions">
        <button class="btn" data-open-course="${escapeHtml(c.id)}">Open</button>
        <button class="btn primary" data-enroll-course="${escapeHtml(c.id)}" ${c.status==='completed'?'disabled':''}>${c.status==='completed'?'Completed':'Continue'}</button>
      </div>
    `;

    // Wire actions
    el.querySelector('[data-open-course]').addEventListener('click', () => {
      toast('Course opened', `Previewing ${c.title} (prototype).`);
    });
    const cont = el.querySelector('[data-enroll-course]');
    if(cont){
      cont.addEventListener('click', () => {
        if(c.status==='completed') return;
        toast('Continuing course', `Loading ${c.title} (prototype).`);
      });
    }

    grid.appendChild(el);
  }
}

function renderAssignments(){
  const tbody = $('#assignmentsTbody');
  tbody.innerHTML = '';

  const filterBtn = $('#viewAssignments .chip.active');
  const filter = filterBtn?.dataset.assgFilter ?? 'all';

  const list = state.assignments.filter(a => {
    if(filter==='all') return true;
    if(filter==='open') return a.status==='open';
    if(filter==='done') return a.status==='done';
    return true;
  });

  for(const a of list){
    const tr = document.createElement('tr');

    const statusClass = a.status==='done'?'done':'open';
    tr.innerHTML = `
      <td>
        <div style="font-weight:1000">${escapeHtml(a.title)}</div>
      </td>
      <td>${escapeHtml(a.course)}</td>
      <td>${escapeHtml(a.due)}</td>
      <td>
        <span class="status ${statusClass}">
          <span class="dot" aria-hidden="true"></span>
          <span>${a.status==='done'?'Done':'Open'}</span>
        </span>
      </td>
      <td>
        <button class="btn ${a.status==='done'?'':'primary'}" data-assg-id="${escapeHtml(a.id)}" ${a.status==='done'?'disabled':''}>
          ${a.status==='done'?'Done':'Mark done'}
        </button>
      </td>
    `;

    const btn = tr.querySelector('[data-assg-id]');
    btn.addEventListener('click', () => {
      a.status = 'done';
      saveState();
      renderAll();
      toast('Assignment updated', `${a.title} marked as done.`);
    });

    tbody.appendChild(tr);
  }
}

function renderTimetable(){
  const host = $('#timetableGrid');
  const days = state.timetable.days;
  host.innerHTML='';

  // headers
  host.appendChild(document.createElement('div')).className = 'tcell head';
  for(const d of days){
    const head = document.createElement('div');
    head.className='tcell head';
    head.innerHTML = `<div class="tday">${escapeHtml(d)}</div>`;
    host.appendChild(head);
  }

  // body (single row grouping; each cell contains stacked slots)
  const row = document.createElement('div');
  row.style.display='contents';

  for(const d of days){
    const cell = document.createElement('div');
    cell.className='tcell';
    const slots = state.timetable.slots[d] ?? [];
    cell.innerHTML = `
      <div class="tslots">
        ${slots.map(s => `
          <div class="slot">
            <div class="s1">${escapeHtml(s.title)}</div>
            <div class="s2">${escapeHtml(s.time)} • ${escapeHtml(s.detail)}</div>
          </div>
        `).join('')}
      </div>
    `;
    host.appendChild(cell);
  }
}

function renderAnnouncements(){
  const grid = $('#announcementsGrid');
  grid.innerHTML='';

  for(const n of state.announcements){
    const el = document.createElement('div');
    el.className='card';
    el.innerHTML = `
      <div class="card-top">
        <div class="card-title">${escapeHtml(n.title)}</div>
        <div class="pill pill-info">${escapeHtml(n.createdAt)}</div>
      </div>
      <div class="course-desc" style="font-size:14px; color: var(--text);">${escapeHtml(n.message)}</div>
      <div class="item-meta" style="margin-top: 10px;">Audience: ${escapeHtml(formatAudience(n.audience))}</div>
      <div class="course-actions">
        <button class="btn" data-dismiss-ann="${escapeHtml(n.id)}">Archive</button>
      </div>
    `;

    el.querySelector('[data-dismiss-ann]').addEventListener('click', () => {
      state.announcements = state.announcements.filter(x => x.id !== n.id);
      saveState();
      renderAll();
      toast('Archived', `Announcement “${n.title}” archived.`);
    });

    grid.appendChild(el);
  }
}

async function loadView(route){
  const viewsRoot = $('#viewsRoot');
  const map = {
    dashboard: './pages/dashboard.html',
    courses: './pages/courses.html',
    assignments: './pages/assignments.html',
    timetable: './pages/timetable.html',
    announcements: './pages/announcements.html'
  };

  const url = map[route];
  if(!url) return;

  const res = await fetch(url);
  const html = await res.text();
  viewsRoot.innerHTML = html;

  // Wire route-specific UI after mount
  wireCourseFilter();
  wireAssignmentFilter();
  wireModal();

  // Dashboard action button exists only on that page
  wireDashboardActions();
}

function renderAll(){
  // Theme
  applyThemeFromStorage();

  const auth = $('#authView');
  if(!state.signedIn){
    auth.hidden = false;
    $('#viewsRoot').innerHTML = '';
    return;
  }

  auth.hidden = true;

  // Nav active state
  $$('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === appRouter.currentRoute);
  });

  $('#profileName').textContent = state.user?.name ?? 'Student';
  $('#assignmentBadge').textContent = String(state.assignments.filter(a=>a.status==='open').length);

  // Load current route view
  loadView(appRouter.currentRoute);
}



const appRouter = {
  currentRoute: 'dashboard',
  navigate(route){
    this.currentRoute = route;
    // update nav link active
    $$('.nav-link').forEach(a => {
      a.classList.toggle('active', a.dataset.route === route);
    });
    renderAll();
    // load page content
    if(state.signedIn){
      loadView(route).then(() => {
        if(route==='dashboard') renderDashboard();
        if(route==='courses') renderCourses();
        if(route==='assignments') renderAssignments();
        if(route==='timetable') renderTimetable();
        if(route==='announcements') renderAnnouncements();
      });
    }
  }
};


function wireNavigation(){
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-route]');
    if(!link) return;
    e.preventDefault();
    const route = link.dataset.route;
    if(route) appRouter.navigate(route);
  });
}


function wireCourseFilter(){
  $$('#viewCourses .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#viewCourses .seg-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      renderCourses();
    });
  });
}

function wireAssignmentFilter(){
  $$('#viewAssignments .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#viewAssignments .chip').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      renderAssignments();
    });
  });
}

function wireSearch(){
  const input = $('#globalSearch');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if(!q){
      // keep current route
      renderAll();
      return;
    }

    // Simple heuristic: if matches courses -> go courses; assignments -> assignments; announcements -> announcements
    const courseHit = state.courses.some(c => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q));
    const assgHit = state.assignments.some(a => a.title.toLowerCase().includes(q) || a.course.toLowerCase().includes(q));
    const annHit = state.announcements.some(n => n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q));

    const route = courseHit ? 'courses' : (assgHit ? 'assignments' : (annHit ? 'announcements' : appRouter.currentRoute));
    appRouter.navigate(route);

    // Add lightweight highlight by toast
    toast('Search', `Found results for “${q}” (prototype).`);
  });
}

function openModal(){
  const modal = $('#modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal(){
  const modal = $('#modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function wireModal(){
  const modal = $('#modal');
  $('#modalClose').addEventListener('click', closeModal);
  $('#cancelBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if(e.target === modal) closeModal();
  });

  const openBtns = [$('#newAnnouncementBtn'), $('#createAnnouncementBtn2')].filter(Boolean);
  openBtns.forEach(btn => btn.addEventListener('click', () => openModal()));

  $('#announcementForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#annTitle').value.trim();
    const message = $('#annMessage').value.trim();
    const audience = $('#annAudience').value;

    const id = `n_${Math.random().toString(16).slice(2)}`;
    state.announcements.unshift({
      id,
      title,
      message,
      audience,
      createdAt: 'Just now'
    });

    saveState();
    closeModal();
    $('#announcementForm').reset();
    appRouter.navigate('announcements');
    toast('Published', `Announcement “${title}” is live.`);
  });
}

function wireAuth(){
  const form = $('#loginForm');
  const demo = $('#demoLogin');

  demo.addEventListener('click', (e) => {
    e.preventDefault();
    state.user = { name: 'Alex', email: 'alex@webforge.edu' };
    state.signedIn = true;
    saveState();
    toast('Signed in', 'Demo account loaded.');
    appRouter.navigate('dashboard');
    renderAll();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const email = fd.get('email');
    const name = (email || '').split('@')[0] || 'Student';

    state.user = { name: name.replaceAll(/[^a-zA-Z0-9]/g,'') || 'Student', email };
    state.signedIn = true;
    saveState();
    toast('Signed in', `Welcome, ${state.user.name}.`);
    appRouter.navigate('dashboard');
    renderAll();
  });

  $('#logoutBtn').addEventListener('click', () => {
    state.signedIn = false;
    saveState();
    toast('Signed out', 'Session cleared (prototype).');
    appRouter.navigate('dashboard');
    renderAll();
  });
}

function wireDashboardActions(){
  $('#markAllDoneBtn').addEventListener('click', () => {
    state.assignments = state.assignments.map(a => ({...a, status: 'done'}));
    saveState();
    renderAll();
    toast('Updated', 'All open assignments marked as done.');
  });
}

function initThemeToggle(){
  const btn = $('#themeToggle');
  btn.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme || 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    setTheme(next);
    toast('Theme', next === 'light' ? 'Light mode enabled.' : 'Dark mode enabled.');
    renderAll();
  });
}

function init(){
  applyThemeFromStorage();
  wireNavigation();
  wireCourseFilter();
  wireAssignmentFilter();
  wireSearch();
  wireModal();
  wireAuth();
  wireDashboardActions();
  initThemeToggle();

  // Initial route visibility based on sign-in state
  renderAll();

  // Nav link click default route
  $$('.nav-link').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      appRouter.navigate(a.dataset.route);
    });
  });
}

init();

