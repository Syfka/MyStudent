/* script.js
 - Auth (register/login/logout) with localStorage keys: msh_users, msh_logged
 - Theme (msh_theme)
 - Protect pages (redirect if not logged)
 - Announcements CRUD (msh_announcements)
 - Render courses (static demo)
 - Render sidebar user & active nav
*/

/* ======= Utilities & keys ======= */
const LS_KEYS = {
    users: 'msh_users',
    logged: 'msh_logged',
    announcements: 'msh_announcements',
    theme: 'msh_theme'
  };
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const saveJSON = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const loadJSON = k => { try { return JSON.parse(localStorage.getItem(k)) || null } catch(e){ return null } };
  
  /* ======= THEME ======= */
  function applyTheme(){
    const t = localStorage.getItem(LS_KEYS.theme) || 'light';
    if(t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }
  function toggleTheme(){
    const nowDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem(LS_KEYS.theme, nowDark ? 'dark' : 'light');
  }
  document.addEventListener('click', e => {
    if(e.target && e.target.matches('[data-theme-toggle]')) toggleTheme();
  });
  document.addEventListener('DOMContentLoaded', applyTheme);
  
  /* ======= AUTH ======= */
  function getUsers(){ return loadJSON(LS_KEYS.users) || [] }
  function setUsers(u){ saveJSON(LS_KEYS.users, u) }
  
  function registerHandler(e){
    e.preventDefault();
    const full = $('#reg_fullname')?.value.trim() || '';
    const sid = $('#reg_studentid')?.value.trim() || '';
    const email = $('#reg_email')?.value.trim() || '';
    const username = $('#reg_username')?.value.trim();
    const pass = $('#reg_password')?.value;
    if(!username || !pass){ alert('Please fill username & password'); return; }
    const users = getUsers();
    if(users.find(x => x.username === username)){ alert('Username already exists'); return; }
    users.push({ fullname: full, studentId: sid, email, username, password: pass });
    setUsers(users);
    alert('Registered — please login.');
    window.location.href = 'index.html';
  }
  
  function loginHandler(e){
    e.preventDefault();
    const username = $('#login_username')?.value.trim();
    const password = $('#login_password')?.value;
    const users = getUsers();
    const me = users.find(u => u.username === username && u.password === password);
    if(!me){ alert('Invalid credentials'); return; }
    localStorage.setItem(LS_KEYS.logged, username);
    window.location.href = 'dashboard.html';
  }
  
  function logout(){
    localStorage.removeItem(LS_KEYS.logged);
    window.location.href = 'index.html';
  }
  document.addEventListener('click', e => {
    if(e.target && e.target.matches('[data-logout]')) logout();
  });
  
  /* ======= PROTECT PAGES & SIDEBAR ======= */
  function protectPages(){
    const path = location.pathname.split('/').pop();
    if(['index.html','register.html','', 'login.html'].includes(path)) return;
    if(!localStorage.getItem(LS_KEYS.logged)) window.location.href = 'index.html';
  }
  function renderSidebarUser(){
    const username = localStorage.getItem(LS_KEYS.logged);
    if(!username) return;
    const users = getUsers();
    const me = users.find(u => u.username === username);
    $$('.side-username').forEach(el => el.textContent = me ? `${me.fullname || me.username} • ${me.studentId || ''}` : username );
  }
  function setActiveNav(){
    const path = location.pathname.split('/').pop();
    $$('nav.nav a').forEach(a => {
      const href = a.getAttribute('href');
      if(href && href.endsWith(path)) a.classList.add('active');
      else a.classList.remove('active');
    });
  }
  
  /* ======= ANNOUNCEMENTS CRUD ======= */
  function ensureAnnouncements(){
    let a = loadJSON(LS_KEYS.announcements);
    if(!a || !a.length){
      a = [{ id:1, title:'Welcome to MyStudyHub', body:'This is your student portal—explore the dashboard and settings!', date: new Date().toLocaleDateString() }];
      saveJSON(LS_KEYS.announcements, a);
    }
  }
  function renderAnnouncements(){
    const wrap = $('#ann_wrap');
    if(!wrap) return;
    const list = loadJSON(LS_KEYS.announcements) || [];
    wrap.innerHTML = list.map(item => `
      <div class="card" style="margin-bottom:12px">
        <h3>${item.title}</h3>
        <p class="small">${item.date}</p>
        <p style="margin-top:8px">${item.body}</p>
        <div style="margin-top:10px">
          <button class="btn btn-ghost" data-ann-edit="${item.id}">Edit</button>
          <button class="btn btn-ghost" data-ann-del="${item.id}">Delete</button>
        </div>
      </div>`).join('');
  }
  
  document.addEventListener('click', e => {
    const del = e.target?.dataset?.annDel;
    const edit = e.target?.dataset?.annEdit;
    if(del){
      let list = loadJSON(LS_KEYS.announcements) || [];
      list = list.filter(a => String(a.id) !== String(del));
      saveJSON(LS_KEYS.announcements, list);
      renderAnnouncements();
    }
    if(edit){
      let list = loadJSON(LS_KEYS.announcements) || [];
      const item = list.find(a => String(a.id) === String(edit));
      if(!item) return;
      const t = prompt('Edit title', item.title);
      const b = prompt('Edit body', item.body);
      if(t) item.title = t; if(b) item.body = b;
      saveJSON(LS_KEYS.announcements, list);
      renderAnnouncements();
    }
  });
  function addAnnouncement(e){
    e.preventDefault();
    const title = $('#ann_title')?.value.trim();
    const body = $('#ann_body')?.value.trim();
    if(!title || !body){ alert('Title & body required'); return; }
    let list = loadJSON(LS_KEYS.announcements) || [];
    const id = (list[list.length-1]?.id || 0) + 1;
    list.push({id, title, body, date: new Date().toLocaleDateString()});
    saveJSON(LS_KEYS.announcements, list);
    $('#ann_title').value=''; $('#ann_body').value='';
    renderAnnouncements();
  }
  
  /* ======= COURSES & TIMETABLE (static demo) ======= */
  function renderCourses(){
    const wrap = $('#courses_wrap');
    if(!wrap) return;
    const demo = [
      {code:'WD101', title:'Web Development', lecturer:'Dr Aina', credit:3},
      {code:'DB201', title:'Database Systems', lecturer:'Mr Hafiz', credit:2},
      {code:'UI303', title:'UI/UX Design', lecturer:'Pn Siti', credit:2}
    ];
    wrap.innerHTML = `<div class="grid">${demo.map(c => `
      <div class="card"><h3>${c.title} <span class="badge">${c.code}</span></h3><p class="small">${c.lecturer} · ${c.credit} credits</p></div>`).join('')}</div>`;
  }
  function renderTimetable(){
    const wrap = $('#timetable_wrap');
    if(!wrap) return;
    const data = [
      {day:'Mon', time:'9:00 - 11:00', course:'Web Development'},
      {day:'Tue', time:'2:00 - 4:00', course:'Database Systems'},
      {day:'Thu', time:'10:00 - 12:00', course:'UI/UX Design'}
    ];
    wrap.innerHTML = `<table class="table"><thead><tr><th>Day</th><th>Time</th><th>Course</th></tr></thead><tbody>${data.map(d=>`<tr><td>${d.day}</td><td>${d.time}</td><td>${d.course}</td></tr>`).join('')}</tbody></table>`;
  }
  /* ======= COURSES CRUD ======= */
function ensureCourses(){
    let c = loadJSON('msh_courses');
    if(!c || !c.length){
      c = [
        {id:1, code:'WD101', title:'Web Development', lecturer:'Dr Aina', credit:3},
        {id:2, code:'DB201', title:'Database Systems', lecturer:'Mr Hafiz', credit:2},
        {id:3, code:'UI303', title:'UI/UX Design', lecturer:'Pn Siti', credit:2}
      ];
      saveJSON('msh_courses', c);
    }
  }
  
  function renderCourses(){
    const wrap = $('#courses_wrap');
    if(!wrap) return;
    const list = loadJSON('msh_courses') || [];
    wrap.innerHTML = `<div class="grid">${list.map(c => `
      <div class="card">
        <h3>${c.title} <span class="badge">${c.code}</span></h3>
        <p class="small">${c.lecturer} · ${c.credit} credits</p>
        <div style="margin-top:10px">
          <button class="btn btn-ghost" data-course-edit="${c.id}">Edit</button>
          <button class="btn btn-ghost" data-course-del="${c.id}">Delete</button>
        </div>
      </div>`).join('')}</div>`;
  }
  
  // Add Course
  function addCourse(e){
    e.preventDefault();
    const code = $('#course_code')?.value.trim();
    const title = $('#course_title')?.value.trim();
    const lecturer = $('#course_lecturer')?.value.trim();
    const credit = parseInt($('#course_credit')?.value);
    if(!code || !title || !lecturer || !credit){ alert('All fields required'); return; }
    let list = loadJSON('msh_courses') || [];
    const id = (list[list.length-1]?.id || 0) + 1;
    list.push({id, code, title, lecturer, credit});
    saveJSON('msh_courses', list);
    $('#course_code').value=''; $('#course_title').value=''; $('#course_lecturer').value=''; $('#course_credit').value='';
    renderCourses();
  }
  
  // Edit / Delete Courses
  document.addEventListener('click', e => {
    const del = e.target?.dataset?.courseDel;
    const edit = e.target?.dataset?.courseEdit;
    if(del){
      let list = loadJSON('msh_courses') || [];
      list = list.filter(c => String(c.id) !== String(del));
      saveJSON('msh_courses', list);
      renderCourses();
    }
    if(edit){
      let list = loadJSON('msh_courses') || [];
      const c = list.find(x => String(x.id) === String(edit));
      if(!c) return;
      const code = prompt('Course Code', c.code);
      const title = prompt('Course Title', c.title);
      const lecturer = prompt('Lecturer', c.lecturer);
      const credit = prompt('Credits', c.credit);
      if(code) c.code = code;
      if(title) c.title = title;
      if(lecturer) c.lecturer = lecturer;
      if(credit) c.credit = parseInt(credit);
      saveJSON('msh_courses', list);
      renderCourses();
    }
  });
  
  
  /* ======= PROFILE ======= */
  function renderProfile(){
    const u = localStorage.getItem(LS_KEYS.logged);
    if(!u) return;
    const me = getUsers().find(x => x.username === u);
    if(!me) return;
    if($('#pf_fullname')) $('#pf_fullname').value = me.fullname || '';
    if($('#pf_studentid')) $('#pf_studentid').value = me.studentId || '';
    if($('#pf_email')) $('#pf_email').value = me.email || '';
    if($('#pf_username')) $('#pf_username').value = me.username || '';
  }
  function saveProfile(e){
    e.preventDefault();
    const u = localStorage.getItem(LS_KEYS.logged);
    const users = getUsers();
    const me = users.find(x => x.username === u);
    if(!me) return;
    me.fullname = $('#pf_fullname').value.trim();
    me.studentId = $('#pf_studentid').value.trim();
    me.email = $('#pf_email').value.trim();
    setUsers(users);
    alert('Profile saved');
    renderSidebarUser();
  }
  
  /* ======= INIT ======= */
  document.addEventListener('DOMContentLoaded', () => {
    protectPages();
    renderSidebarUser();
    ensureAnnouncements();
  
    // wire forms
    if($('#form_register')) $('#form_register').addEventListener('submit', registerHandler);
    if($('#form_login')) $('#form_login').addEventListener('submit', loginHandler);
    if($('#ann_form')) $('#ann_form').addEventListener('submit', addAnnouncement);
    if($('#profile_form')) { renderProfile(); $('#profile_form').addEventListener('submit', saveProfile); }
  
    // render pages
    renderAnnouncements();
    ensureCourses();
    renderCourses();

    if($('#course_form')) $('#course_form').addEventListener('submit', addCourse);

    renderTimetable();
    setActiveNav();
  });
  
  

