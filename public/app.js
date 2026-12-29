const form = document.getElementById('add-form');
const nameInput = document.getElementById('name');
const marksInput = document.getElementById('marks');
const message = document.getElementById('message');
const rows = document.getElementById('rows');
const summary = document.getElementById('summary');
const submitButton = document.getElementById('submit-button');
const cancelEdit = document.getElementById('cancel-edit');
let editingId = null;

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? 'error' : 'ok';
}
function resetForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = 'Add student';
  cancelEdit.hidden = true;
}
cancelEdit.addEventListener('click', resetForm);
function editStudent(s) {
  editingId = s.id;
  nameInput.value = s.name;
  marksInput.value = s.marks;
  submitButton.textContent = 'Save changes';
  cancelEdit.hidden = false;
  showMessage(`Editing ${s.name}.`, false);
  nameInput.focus();
}
function showStudents(students) {
  rows.textContent = '';
  for (const s of students) {
    const tr = document.createElement('tr');
    if (s.marks < 40) tr.className = 'fail';
    for (const value of [s.name, s.marks, s.grade]) {
      const td = document.createElement('td');
      td.textContent = value;
      tr.append(td);
    }
    const td = document.createElement('td');
    for (const [label, className, action] of [
      ['Edit', 'edit', () => editStudent(s)],
      ['Remove', 'remove', () => removeStudent(s.id)],
    ]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.className = className;
      button.setAttribute('aria-label', `${label} ${s.name}`);
      button.addEventListener('click', action);
      td.append(button);
    }
    tr.append(td);
    rows.append(tr);
  }
  if (!students.length) {
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'No students yet. Add the first result above.';
    const tr = document.createElement('tr');
    tr.append(td);
    rows.append(tr);
  }
}
async function loadAll() {
  try {
    const [listRes, sumRes] = await Promise.all([
      fetch('/api/students'), fetch('/api/students/summary'),
    ]);
    if (!listRes.ok || !sumRes.ok) throw new Error('Server error');
    showStudents(await listRes.json());
    const s = await sumRes.json();
    summary.textContent = `Students: ${s.count} | Average: ${s.average} | Highest: ${s.highest} | Passed: ${s.passed}`;
  } catch {
    showMessage('Could not load students. Is the server running?', true);
  }
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const updating = editingId !== null;
  const body = { name: nameInput.value,
    marks: marksInput.value === '' ? undefined : Number(marksInput.value) };
  submitButton.disabled = true;
  try {
    const res = await fetch(updating ? `/api/students/${editingId}` : '/api/students', {
      method: updating ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.errors ? data.errors.join(' ') : data.error, true);
      return;
    }
    resetForm();
    showMessage(`${data.name} ${updating ? 'updated' : 'added'}.`, false);
    await loadAll();
  } catch {
    showMessage('Could not save student. Is the server running?', true);
  } finally { submitButton.disabled = false; }
});
async function removeStudent(id) {
  try {
    const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
    if (!res.ok) { const data = await res.json(); throw new Error(data.error); }
    if (editingId === id) resetForm();
    showMessage('Student removed.', false);
    await loadAll();
  } catch (err) { showMessage(err.message || 'Could not remove student.', true); }
}
loadAll();
