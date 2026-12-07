const API = '/api/students';
const $ = (id) => document.getElementById(id);
let students = [];
let searchTimer;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function initials(name = '') { return name.trim().split(/\s+/).slice(0,2).map(part => part[0] || '').join('').toUpperCase(); }
function showToast(message) { const toast = $('toast'); toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2800); }
function prettyDate(date) { if (!date) return '—'; const d = new Date(`${date}T00:00:00`); return d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); }

async function loadStudents(query = '') {
  $('studentRows').innerHTML = '<tr><td colspan="7" class="loading-cell">Loading student records...</td></tr>';
  try {
    const response = await fetch(`${API}${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    if (!response.ok) throw new Error('Could not load students.');
    students = await response.json();
    renderStudents();
    if (!query) updateStats();
  } catch (error) {
    $('studentRows').innerHTML = `<tr><td colspan="7" class="empty-cell"><strong>Unable to connect to the server</strong>Start the Spring Boot application and check your MySQL settings.</td></tr>`;
    $('recordCount').textContent = 'Connection unavailable';
  }
}
function renderStudents() {
  $('sideCount').textContent = students.length;
  $('recordCount').textContent = `Showing ${students.length} student${students.length === 1 ? '' : 's'}`;
  if (!students.length) {
    $('studentRows').innerHTML = '<tr><td colspan="7" class="empty-cell"><div class="empty-icon">♙</div><strong>No students found</strong>Try another search or add a new student.</td></tr>';
    return;
  }
  $('studentRows').innerHTML = students.map(s => {
    const genderClass = s.gender === 'Male' ? 'male' : (s.gender === 'Other' ? 'other' : '');
    return `<tr>
      <td><div class="student-cell"><div class="student-avatar">${escapeHtml(initials(s.name))}</div><div><div class="student-name">${escapeHtml(s.name)}</div><div class="student-email">${escapeHtml(s.email || 'No email added')}</div></div></div></td>
      <td><span class="roll-pill">${escapeHtml(s.rollNo)}</span></td>
      <td><span class="gender-pill ${genderClass}">${escapeHtml(s.gender)}</span></td>
      <td>${escapeHtml(s.phone)}</td><td>${prettyDate(s.dateOfBirth)}</td><td>${escapeHtml(s.className)}</td>
      <td class="actions"><button class="icon-btn" title="Edit student" data-edit="${s.id}">✎</button><button class="icon-btn delete" title="Delete student" data-delete="${s.id}">▣</button></td>
    </tr>`;
  }).join('');
}
function updateStats() {
  $('totalStudents').textContent = students.length;
  $('totalClasses').textContent = new Set(students.map(s => s.className.toLowerCase())).size;
  $('femaleStudents').textContent = students.filter(s => s.gender === 'Female').length;
  $('maleStudents').textContent = students.filter(s => s.gender === 'Male').length;
}
function openModal(student = null) {
  $('studentForm').reset(); $('formError').textContent = '';
  $('studentId').value = student?.id || '';
  $('modalTitle').textContent = student ? 'Edit Student' : 'Add Student';
  $('saveBtn').textContent = student ? 'Update Student' : 'Save Student';
  ['name','rollNo','gender','phone','dateOfBirth','className','email'].forEach(key => { $(key).value = student?.[key] || ''; });
  $('modalBackdrop').classList.add('open'); $('modalBackdrop').setAttribute('aria-hidden','false'); $('name').focus();
}
function closeModal() { $('modalBackdrop').classList.remove('open'); $('modalBackdrop').setAttribute('aria-hidden','true'); }

$('addBtn').addEventListener('click', () => openModal());
$('closeModal').addEventListener('click', closeModal);
$('cancelBtn').addEventListener('click', closeModal);
$('modalBackdrop').addEventListener('click', e => { if (e.target === $('modalBackdrop')) closeModal(); });
$('refreshBtn').addEventListener('click', () => { $('searchInput').value = ''; loadStudents(); });
$('searchInput').addEventListener('input', e => { clearTimeout(searchTimer); searchTimer = setTimeout(() => loadStudents(e.target.value.trim()), 250); });
$('studentRows').addEventListener('click', async e => {
  const edit = e.target.closest('[data-edit]'); const del = e.target.closest('[data-delete]');
  if (edit) { const student = students.find(s => s.id === Number(edit.dataset.edit)); if (student) openModal(student); }
  if (del) {
    const id = Number(del.dataset.delete); const student = students.find(s => s.id === id);
    if (!confirm(`Delete ${student?.name || 'this student'}? This action cannot be undone.`)) return;
    try { const response = await fetch(`${API}/${id}`, {method:'DELETE'}); if (!response.ok) throw new Error(); showToast('Student deleted successfully.'); loadStudents($('searchInput').value.trim()); }
    catch { showToast('Could not delete student. Please try again.'); }
  }
});
$('studentForm').addEventListener('submit', async e => {
  e.preventDefault(); $('formError').textContent = '';
  const id = $('studentId').value;
  const payload = {name:$('name').value.trim(),rollNo:$('rollNo').value.trim(),gender:$('gender').value,phone:$('phone').value.trim(),dateOfBirth:$('dateOfBirth').value,className:$('className').value.trim(),email:$('email').value.trim() || null};
  if (new Date(`${payload.dateOfBirth}T00:00:00`) >= new Date(new Date().toDateString())) { $('formError').textContent = 'Date of birth must be in the past.'; return; }
  $('saveBtn').disabled = true; $('saveBtn').textContent = 'Saving...';
  try {
    const response = await fetch(id ? `${API}/${id}` : API, {method:id ? 'PUT' : 'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if (!response.ok) { let message = 'Unable to save student.'; try { const body = await response.json(); message = body.message || body.detail || message; } catch {} throw new Error(message); }
    closeModal(); showToast(id ? 'Student updated successfully.' : 'Student added successfully.'); $('searchInput').value = ''; await loadStudents();
  } catch (error) { $('formError').textContent = error.message; }
  finally { $('saveBtn').disabled = false; $('saveBtn').textContent = id ? 'Update Student' : 'Save Student'; }
});
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-item').forEach(link => link.addEventListener('click', e => {
  if (link.classList.contains('muted-link')) { e.preventDefault(); showToast(`${link.textContent.trim()} module is planned for a future version.`); }
  else { document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active')); link.classList.add('active'); $('sidebar').classList.remove('open'); }
}));
loadStudents();
