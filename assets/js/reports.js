document.addEventListener('DOMContentLoaded', function() {
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) window.location.href = 'login.php';
    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    if (session.role !== 'admin') document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('cemetery_session'); window.location.href = 'login.php'; });

    let lots = JSON.parse(localStorage.getItem('lots') || '[]');
    if (lots.length === 0) {
        lots = [
            { section: 'Section A', status: 'Occupied' }, { section: 'Section A', status: 'Available' },
            { section: 'Section B', status: 'Occupied' }, { section: 'Section B', status: 'Occupied' },
            { section: 'Section C', status: 'Available' }
        ];
    }
    let payments = JSON.parse(localStorage.getItem('payments') || '[]');
    if (payments.length === 0) {
        payments = [{ amount: 5500, date: '2026-05-01' }, { amount: 8500, date: '2026-05-10' }, { amount: 3500, date: '2026-05-15' }];
    }

    const sections = ['Section A', 'Section B', 'Section C', 'Section D'];
    const occupancyData = sections.map(s => {
        const total = lots.filter(l => l.section === s).length;
        const occupied = lots.filter(l => l.section === s && l.status === 'Occupied').length;
        const available = total - occupied;
        return { section: s, total, occupied, available, rate: total ? Math.round((occupied / total) * 100) : 0 };
    });
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const revenueValues = [12500, 15800, 14200, 18900, 21000, 19500];
    const expiringLots = [
        { lot: 'A-125', end: '2026-06-01', days: 5 },
        { lot: 'B-087', end: '2026-07-15', days: 49 },
        { lot: 'C-234', end: '2026-08-20', days: 85 }
    ];

    let currentReport = 'occupancy';
    let chart;

    function renderOccupancy() {
        const ctx = document.getElementById('reportChart').getContext('2d');
        if (chart) chart.destroy();
        chart = new Chart(ctx, {
            type: 'bar',
            data: { labels: occupancyData.map(d => d.section), datasets: [
                { label: 'Occupied Lots', data: occupancyData.map(d => d.occupied), backgroundColor: '#2c5e47' },
                { label: 'Available Lots', data: occupancyData.map(d => d.available), backgroundColor: '#9dbf5a' }
            ] },
            options: { responsive: true }
        });
        document.getElementById('reportTable').innerHTML = `
            <table class="data-table"><thead><tr><th>Section</th><th>Total Lots</th><th>Occupied</th><th>Available</th><th>Occupancy Rate</th></tr></thead><tbody>
            ${occupancyData.map(d => `<tr><td>${d.section}</td><td>${d.total}</td><td>${d.occupied}</td><td>${d.available}</td><td>${d.rate}%</td></tr>`).join('')}
            </tbody></table>`;
    }

    function renderRevenue() {
        const ctx = document.getElementById('reportChart').getContext('2d');
        if (chart) chart.destroy();
        chart = new Chart(ctx, { type: 'line', data: { labels: months, datasets: [{ label: 'Revenue (₱)', data: revenueValues, borderColor: '#2c5e47', fill: false }] } });
        document.getElementById('reportTable').innerHTML = `<table class="data-table"><thead><tr><th>Month</th><th>Revenue</th></tr></thead><tbody>${months.map((m,i)=>`<tr><td>${m}</td><td>₱ ${revenueValues[i].toLocaleString()}</td></tr>`).join('')}</tbody></table>`;
    }

    function renderExpiration() {
        const ctx = document.getElementById('reportChart').getContext('2d');
        if (chart) chart.destroy();
        chart = new Chart(ctx, { type: 'bar', data: { labels: expiringLots.map(l => l.lot), datasets: [{ label: 'Days remaining', data: expiringLots.map(l => l.days), backgroundColor: '#dc2626' }] } });
        document.getElementById('reportTable').innerHTML = `<table class="data-table"><thead><tr><th>Lot Number</th><th>Expiration Date</th><th>Days Remaining</th><th>Status</th></tr></thead><tbody>${expiringLots.map(l => `<tr><td>${l.lot}</td><td>${l.end}</td><td>${l.days}</td><td>${l.days <= 30 ? 'Critical' : 'Warning'}</td></tr>`).join('')}</tbody></table>`;
    }

    document.querySelectorAll('.report-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            currentReport = tab.dataset.report;
            document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelector('.report-header h3').innerText = tab.innerText;
            if (currentReport === 'occupancy') renderOccupancy();
            else if (currentReport === 'revenue') renderRevenue();
            else renderExpiration();
        });
    });
    document.getElementById('exportBtn').addEventListener('click', () => alert('CSV export simulation: ' + currentReport + ' data would be exported.'));
    renderOccupancy();
});
