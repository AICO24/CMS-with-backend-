// Audit Logs Module – demo data with filtering simulation
document.addEventListener('DOMContentLoaded', function() {
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) {
        window.location.href = 'login.php';
        return;
    }
    if (session.role !== 'admin') {
        window.location.href = 'dashboard_staff.php';
        return;
    }

    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = 'ADMIN';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = 'Administrator';

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('cemetery_session');
        window.location.href = 'login.php';
    });

    // Demo audit log data
    const auditLogs = [
        { timestamp: '2026-05-27 10:30:15', user: 'admin', action: 'Login', details: 'Successful login from IP 192.168.1.1' },
        { timestamp: '2026-05-27 09:45:22', user: 'admin', action: 'Create User', details: 'Created user "john" (Staff)' },
        { timestamp: '2026-05-26 14:20:08', user: 'sarah', action: 'Edit Lot', details: 'Updated lot A-125 price to 5500' },
        { timestamp: '2026-05-26 11:05:33', user: 'admin', action: 'Delete User', details: 'Deleted user "mike" (inactive)' },
        { timestamp: '2026-05-25 16:50:12', user: 'john', action: 'Schedule Burial', details: 'Created burial schedule for Mary Johnson' },
        { timestamp: '2026-05-25 09:12:45', user: 'admin', action: 'Payment Record', details: 'Recorded payment ₱5,500 for lot A-125' },
        { timestamp: '2026-05-24 13:30:00', user: 'sarah', action: 'Relocation Request', details: 'Submitted relocation request for John Smith' },
        { timestamp: '2026-05-23 08:45:22', user: 'admin', action: 'Logout', details: 'User logged out' }
    ];

    function renderLogs(filteredLogs) {
        const tbody = document.getElementById('auditTableBody');
        if (!filteredLogs.length) {
            tbody.innerHTML = '<tr><td colspan="4">No audit logs found.</td></tr>';
            return;
        }
        tbody.innerHTML = filteredLogs.map(log => `
            <tr>
                <td>${log.timestamp}</td>
                <td>${log.user}</td>
                <td>${log.action}</td>
                <td>${log.details}</td>
            </tr>
        `).join('');
    }

    function applyFilters() {
        const userFilter = document.getElementById('userFilter').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        let filtered = [...auditLogs];

        if (userFilter !== 'all') {
            filtered = filtered.filter(log => log.user === userFilter);
        }
        if (startDate) {
            filtered = filtered.filter(log => log.timestamp.split(' ')[0] >= startDate);
        }
        if (endDate) {
            filtered = filtered.filter(log => log.timestamp.split(' ')[0] <= endDate);
        }

        renderLogs(filtered);
    }

    // Export to CSV simulation
    function exportLogs() {
        const userFilter = document.getElementById('userFilter').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        let filtered = [...auditLogs];
        if (userFilter !== 'all') filtered = filtered.filter(log => log.user === userFilter);
        if (startDate) filtered = filtered.filter(log => log.timestamp.split(' ')[0] >= startDate);
        if (endDate) filtered = filtered.filter(log => log.timestamp.split(' ')[0] <= endDate);

        let csvContent = "Timestamp,User,Action,Details\n";
        filtered.forEach(log => {
            csvContent += `"${log.timestamp}","${log.user}","${log.action}","${log.details}"\n`;
        });
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit_logs_${new Date().toISOString().slice(0,19)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    document.getElementById('applyFilter').addEventListener('click', applyFilters);
    document.getElementById('exportAuditLogs').addEventListener('click', exportLogs);

    // Initial render
    renderLogs(auditLogs);
});

