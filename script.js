// script.js – advanced UI features
const sampleLeads = [
  {id: 'L001', name: 'John Doe', phone: '+1-555-1234', status: 'New', notes: 'Interested in 2BHK'},
  {id: 'L002', name: 'Jane Smith', phone: '+1-555-5678', status: 'Contacted', notes: 'Requested brochure'},
  {id: 'L003', name: 'Bob Johnson', phone: '+1-555-9012', status: 'Qualified', notes: 'Ready to view property'},
  // add more dummy data for pagination demo
  {id: 'L004', name: 'Alice Brown', phone: '+1-555-1111', status: 'New', notes: ''},
  {id: 'L005', name: 'Mike Green', phone: '+1-555-2222', status: 'Contacted', notes: ''},
  {id: 'L006', name: 'Sara White', phone: '+1-555-3333', status: 'Qualified', notes: ''},
  {id: 'L007', name: 'Tom Black', phone: '+1-555-4444', status: 'Closed', notes: ''},
  {id: 'L008', name: 'Emma Grey', phone: '+1-555-5555', status: 'New', notes: ''},
  {id: 'L009', name: 'Liam Blue', phone: '+1-555-6666', status: 'Contacted', notes: ''},
  {id: 'L010', name: 'Olivia Pink', phone: '+1-555-7777', status: 'Qualified', notes: ''},
];

let leads = [...sampleLeads]; // mutable copy
let currentPage = 1;
const rowsPerPage = 5;
let sortKey = null; // e.g., 'name'
let sortAsc = true;

function renderTable() {
  const tbody = document.querySelector('#leadsTable tbody');
  tbody.innerHTML = '';
  const start = (currentPage - 1) * rowsPerPage;
  const pageItems = leads.slice(start, start + rowsPerPage);
  pageItems.forEach(lead => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${lead.id}</td>
      <td>${lead.name}</td>
      <td>${lead.phone}</td>
      <td>${lead.status}</td>
      <td><button class="editBtn" data-id="${lead.id}">Edit</button></td>
    `;
    tr.addEventListener('click', e => {
      if (e.target.classList.contains('editBtn')) return; // avoid opening detail when clicking edit
      showDetail(lead);
    });
    tbody.appendChild(tr);
  });
  document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${Math.ceil(leads.length / rowsPerPage)}`;
  // enable/disable pagination buttons
  document.getElementById('prevPage').disabled = currentPage === 1;
  document.getElementById('nextPage').disabled = currentPage >= Math.ceil(leads.length / rowsPerPage);
}

function showDetail(lead) {
  const pane = document.getElementById('detailPane');
  const content = document.getElementById('detailContent');
  content.innerHTML = `
    <p><strong>ID:</strong> ${lead.id}</p>
    <p><strong>Name:</strong> ${lead.name}</p>
    <p><strong>Phone:</strong> ${lead.phone}</p>
    <p><strong>Status:</strong> ${lead.status}</p>
    <p><strong>Notes:</strong> ${lead.notes}</p>
  `;
  pane.hidden = false;
}

document.getElementById('closeDetail').addEventListener('click', () => {
  document.getElementById('detailPane').hidden = true;
});

// Search filter
document.getElementById('search').addEventListener('input', e => {
  const term = e.target.value.toLowerCase();
  const filtered = sampleLeads.filter(l =>
    l.id.toLowerCase().includes(term) ||
    l.name.toLowerCase().includes(term) ||
    l.phone.toLowerCase().includes(term) ||
    l.status.toLowerCase().includes(term)
  );
  leads = filtered;
  currentPage = 1;
  renderTable();
});

// Pagination controls
document.getElementById('prevPage').addEventListener('click', () => {
  if (currentPage > 1) { currentPage--; renderTable(); }
});
document.getElementById('nextPage').addEventListener('click', () => {
  if (currentPage < Math.ceil(leads.length / rowsPerPage)) { currentPage++; renderTable(); }
});

// Sorting
document.querySelectorAll('.sortable').forEach(th => {
  th.addEventListener('click', () => {
    const key = th.dataset.key;
    if (sortKey === key) {
      sortAsc = !sortAsc; // toggle direction
    } else {
      sortKey = key;
      sortAsc = true;
    }
    leads.sort((a, b) => {
      if (a[key] < b[key]) return sortAsc ? -1 : 1;
      if (a[key] > b[key]) return sortAsc ? 1 : -1;
      return 0;
    });
    currentPage = 1;
    renderTable();
    // update visual indicator (optional simple arrow)
    document.querySelectorAll('.sortable').forEach(el => el.textContent = el.textContent.replace(/ ▲| ▼/g, ''));
    th.textContent = th.textContent.replace(/ ▲| ▼/g, '') + (sortAsc ? ' ▲' : ' ▼');
  });
});

// Dark mode toggle
document.getElementById('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  document.querySelectorAll('header, .lead-list, .lead-detail, .modal-content').forEach(el => el.classList.toggle('dark-mode'));
  // also toggle dark mode on the modal overlay itself
  document.querySelector('.modal').classList.toggle('dark-mode');
  document.body.classList.toggle('dark-mode');
  document.querySelectorAll('header, .lead-list, .lead-detail, .modal-content').forEach(el => el.classList.toggle('dark-mode'));
});

// Modal handling for Add / Edit
const modal = document.getElementById('leadModal');
const modalClose = document.getElementById('modalClose');
const addBtn = document.getElementById('addLeadBtn');
const leadForm = document.getElementById('leadForm');
let editingId = null;

addBtn.addEventListener('click', () => {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add Lead';
  leadForm.reset();
  modal.hidden = false;
});
modalClose.addEventListener('click', () => modal.hidden = true);
window.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });

// Edit button delegation
document.querySelector('#leadsTable tbody').addEventListener('click', e => {
  if (e.target.classList.contains('editBtn')) {
    const id = e.target.dataset.id;
    const lead = leads.find(l => l.id === id);
    if (!lead) return;
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Edit Lead';
    document.getElementById('formId').value = lead.id;
    document.getElementById('formName').value = lead.name;
    document.getElementById('formPhone').value = lead.phone;
    document.getElementById('formStatus').value = lead.status;
    document.getElementById('formNotes').value = lead.notes;
    modal.hidden = false;
  }
});

leadForm.addEventListener('submit', e => {
  e.preventDefault();
  const newLead = {
    id: document.getElementById('formId').value.trim(),
    name: document.getElementById('formName').value.trim(),
    phone: document.getElementById('formPhone').value.trim(),
    status: document.getElementById('formStatus').value,
    notes: document.getElementById('formNotes').value.trim()
  };
  if (editingId) {
    // update existing
    const idx = leads.findIndex(l => l.id === editingId);
    if (idx !== -1) leads[idx] = newLead;
  } else {
    // add new at top
    leads.unshift(newLead);
  }
  // reset filters/pagination
  currentPage = 1;
  renderTable();
  modal.hidden = true;
});

// Initial render
renderTable();
