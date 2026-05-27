document.addEventListener('DOMContentLoaded', function() {
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) window.location.href = 'login.php';
    if (session.role !== 'admin') window.location.href = 'dashboard_staff.php';

    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = 'ADMIN';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = 'Administrator';

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('cemetery_session');
        window.location.href = 'login.php';
    });

    let users = [
        { id: 1, fullName: 'Admin User', username: 'admin', email: 'admin@cemetery.com', password: 'admin123', role: 'admin', status: 'active', lastLogin: '2026-05-27 10:30' },
        { id: 2, fullName: 'John Personnel', username: 'john', email: 'john@cemetery.com', password: 'staff123', role: 'staff', status: 'active', lastLogin: '2026-05-27 09:15' },
        { id: 3, fullName: 'Sarah Manager', username: 'sarah', email: 'sarah@cemetery.com', password: 'staff123', role: 'staff', status: 'active', lastLogin: '2026-05-26 14:20' },
        { id: 4, fullName: 'Mike Clerk', username: 'mike', email: 'mike@cemetery.com', password: 'staff123', role: 'staff', status: 'inactive', lastLogin: '2026-05-20 08:45' }
    ];
    let nextId = 5;

    function renderStats() {
        const total = users.length, active = users.filter(u => u.status === 'active').length;
        const adminCount = users.filter(u => u.role === 'admin').length;
        const staffCount = users.filter(u => u.role === 'staff').length;
        document.getElementById('totalUsers').innerText = total;
        document.getElementById('activeUsers').innerText = active;
        document.getElementById('adminCount').innerText = adminCount;
        document.getElementById('staffCount').innerText = staffCount;
    }

    function renderTable() {
        const tbody = document.getElementById('usersTableBody');
        if (!users.length) { tbody.innerHTML = '<tr><td colspan="8">No users found.</td></tr>'; return; }
        tbody.innerHTML = users.map(u => `
            <tr data-id="${u.id}">
                <td>U${String(u.id).padStart(4,'0')}</td>
                <td>${u.fullName}</td>
                <td>${u.username}</td>
                <td>${u.email}</td>
                <td>${u.role === 'admin' ? 'Administrator' : 'Staff'}</td>
                <td><span class="status-badge status-${u.status}">${u.status}</span></td>
                <td>${u.lastLogin || 'Never'}</td>
                <td class="action-buttons">
                    <button class="btn-edit-user"><i class="fas fa-pen"></i></button>
                    <button class="btn-toggle-user"><i class="fas ${u.status === 'active' ? 'fa-ban' : 'fa-check-circle'}"></i></button>
                    <button class="btn-delete-user"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
        document.querySelectorAll('.btn-edit-user').forEach(btn => btn.addEventListener('click', () => openEditModal(parseInt(btn.closest('tr').dataset.id))));
        document.querySelectorAll('.btn-toggle-user').forEach(btn => btn.addEventListener('click', () => { const id = parseInt(btn.closest('tr').dataset.id); const u = users.find(u => u.id === id); if (u) { u.status = u.status === 'active' ? 'inactive' : 'active'; render(); } }));
        document.querySelectorAll('.btn-delete-user').forEach(btn => btn.addEventListener('click', () => { const id = parseInt(btn.closest('tr').dataset.id); if (confirm('Delete this user? Temporary.')) { users = users.filter(u => u.id !== id); render(); } }));
    }

    function render() { renderStats(); renderTable(); }

    function openAddModal() { document.getElementById('modalTitle').innerText = 'Add New User'; document.getElementById('userForm').reset(); document.getElementById('userId').value = ''; document.getElementById('userModal').style.display = 'flex'; }
    function openEditModal(id) { const u = users.find(u => u.id === id); if (!u) return; document.getElementById('modalTitle').innerText = 'Edit User'; document.getElementById('userId').value = u.id; document.getElementById('fullName').value = u.fullName; document.getElementById('username').value = u.username; document.getElementById('email').value = u.email; document.getElementById('password').value = u.password; document.getElementById('role').value = u.role; document.getElementById('status').value = u.status; document.getElementById('userModal').style.display = 'flex'; }
    function saveUser(e) { e.preventDefault(); const id = document.getElementById('userId').value; const newUser = { fullName: document.getElementById('fullName').value.trim(), username: document.getElementById('username').value.trim(), email: document.getElementById('email').value.trim(), password: document.getElementById('password').value, role: document.getElementById('role').value, status: document.getElementById('status').value, lastLogin: null }; if (id) { const idx = users.findIndex(u => u.id == id); if (idx !== -1) users[idx] = { ...users[idx], ...newUser }; } else { newUser.id = nextId++; users.push(newUser); } document.getElementById('userModal').style.display = 'none'; render(); }

    document.getElementById('openAddModal').addEventListener('click', openAddModal);
    document.getElementById('userForm').addEventListener('submit', saveUser);
    document.querySelector('.close').addEventListener('click', () => document.getElementById('userModal').style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === document.getElementById('userModal')) document.getElementById('userModal').style.display = 'none'; });
    render();
});

