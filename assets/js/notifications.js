document.addEventListener('DOMContentLoaded', function() {
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) window.location.href = 'login.php';
    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    if (session.role !== 'admin') document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('cemetery_session'); window.location.href = 'login.php'; });

    let notifications = [
        { id: 1, title: 'Lot A-125 expiring soon', message: 'Lease ends in 5 days. Please contact family.', type: 'warning', date: '2026-05-27', read: false },
        { id: 2, title: 'New relocation request', message: 'John Smith requested relocation from A-125 to A-089.', type: 'info', date: '2026-05-26', read: false },
        { id: 3, title: 'Payment received', message: 'Payment of ₱5,500 recorded for Lot A-089.', type: 'success', date: '2026-05-25', read: true },
        { id: 4, title: 'Upcoming burial schedule', message: 'Burial for Mary Johnson scheduled on 2026-06-01.', type: 'info', date: '2026-05-24', read: false }
    ];
    let nextId = 5;

    function render() {
        const unread = notifications.filter(n => !n.read).length;
        document.getElementById('unreadCount').innerText = unread;
        document.getElementById('totalCount').innerText = notifications.length;
        const container = document.getElementById('notificationsList');
        if (notifications.length === 0) { container.innerHTML = '<div class="empty-state">No notifications.</div>'; return; }
        container.innerHTML = notifications.map(n => `
            <div class="notification-item ${n.read ? 'read' : 'unread'}" data-id="${n.id}">
                <div class="notification-icon-small"><i class="fas ${n.type === 'warning' ? 'fa-exclamation-triangle' : (n.type === 'success' ? 'fa-check-circle' : 'fa-info-circle')}"></i></div>
                <div class="notification-content">
                    <div class="notification-title">${n.title}</div>
                    <div class="notification-message">${n.message}</div>
                    <div class="notification-date">${n.date}</div>
                </div>
                <div class="notification-actions">
                    <button class="mark-read-btn">${n.read ? 'Mark Unread' : 'Mark as Read'}</button>
                    <button class="delete-notif-btn"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join('');
        document.querySelectorAll('.mark-read-btn').forEach((btn, idx) => btn.addEventListener('click', () => { notifications[idx].read = !notifications[idx].read; render(); }));
        document.querySelectorAll('.delete-notif-btn').forEach((btn, idx) => btn.addEventListener('click', () => { notifications.splice(idx, 1); render(); }));
    }
    render();
});
