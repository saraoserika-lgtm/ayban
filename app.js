const $ = i => document.getElementById(i);
const subjects = [['IT201','Object Oriented Programming',3,'Mon/Wed 8:00-9:30','1.50'],['IT202','Database Systems',3,'Tue/Thu 9:30-11:00','1.75'],['IT203','Platform Technology',3,'Mon/Wed 1:00-2:30','1.25'],['ACC101','Accounting',3,'Fri 8:00-11:00','2.00'],['PE103','Physical Education',2,'Sat 8:00-10:00','1.00']];
let mine = [], me;
const load = (k, d) => JSON.parse(localStorage.getItem(k)) ?? d;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const table = (head, rows) => `<div class="card"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const card = (t, b='') => `<div class="card"><h2>${t}</h2>${b}</div>`;
const taken = () => subjects.filter(s => mine.includes(s[0]));
const units = () => taken().reduce((n,s) => n + s[2], 0);
const pages = {
  Home: () => card('Welcome, ' + esc(me.name), `<p>Student number ${esc(me.id)}</p><p>Enrolled subjects: <b>${mine.length}</b>, units: <b>${units()}</b></p>`) + card('Announcement','<p>Sample: Enrollment for the second semester is open.</p>'),
  Enrollment: () => card('Enrollment','<p>Add or drop your subjects.</p>') + table(['Code','Subject','Units','Schedule',''], subjects.map(s => [s[0],s[1],s[2],s[3],`<button onclick="toggle('${s[0]}')">${mine.includes(s[0])?'Drop':'Add'}</button>`])),
  Schedule: () => card('My schedule', mine.length?'':'<p>Add subjects in Enrollment first.</p>') + table(['Code','Subject','Schedule'], taken().map(s => [s[0],s[1],s[3]])),
  Grades: () => card('Sample grades (previous term)') + table(['Code','Subject','Grade'], subjects.map(s => [s[0],s[1],s[4]])),
  Account: () => card('Sample assessment') + table(['Item','Amount'], [['Tuition','₱'+units()*200],['Miscellaneous','₱'+(mine.length?1500:0)],['Total','₱'+(units()*200+(mine.length?1500:0))]])
};
function show(name) {
  $('page').innerHTML = pages[name]();
  $('nav').innerHTML = Object.keys(pages).map(p => `<button class="${p===name?'on':''}" onclick="show('${p}')">${p}</button>`).join('') + '<button onclick="location.reload()">Log out</button>';
}
function toggle(code) {
  mine = mine.includes(code) ? mine.filter(c => c !== code) : [...mine, code];
  localStorage.setItem('enrolled_' + me.id, JSON.stringify(mine));
  show('Enrollment');
}
$('login').onsubmit = e => {
  e.preventDefault();
  const id = $('id').value.trim(), pw = $('pw').value, name = $('name').value.trim();
  const users = load('students', {});
  users['2026-0001'] = { name: 'Demo Student', pw: 'student123' };
  if (e.submitter.value === 'register') {
    if (!name || pw.length < 6) return $('msg').textContent = 'Enter your name and a password of 6 or more characters.';
    if (Object.hasOwn(users, id)) return $('msg').textContent = 'That student number already has an account.';
    users[id] = { name, pw };
    localStorage.setItem('students', JSON.stringify(users));
  } else if (!Object.hasOwn(users, id) || users[id].pw !== pw) return $('msg').textContent = 'Wrong student number or password.';
  me = { id, name: users[id].name };
  mine = load('enrolled_' + id, []);
  $('login').hidden = true; $('nav').hidden = false; show('Home');
};
