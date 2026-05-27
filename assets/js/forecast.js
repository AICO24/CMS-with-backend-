document.addEventListener('DOMContentLoaded', function() {
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) window.location.href = 'login.php';
    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    if (session.role !== 'admin') document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    document.getElementById('logoutBtn').addEventListener('click', () => { localStorage.removeItem('cemetery_session'); window.location.href = 'login.php'; });

    // Demo lot data – replace with actual from localStorage if needed
    let lots = JSON.parse(localStorage.getItem('lots') || '[]');
    if (lots.length === 0) {
        lots = [{ status: 'Occupied' }, { status: 'Occupied' }, { status: 'Available' }];
    }
    const totalLots = lots.length;
    const occupiedLots = lots.filter(l => l.status === 'Occupied').length;
    const occupancyRate = Math.round((occupiedLots / totalLots) * 100);

    document.getElementById('totalCapacity').innerText = totalLots;
    document.getElementById('currentOccupancy').innerText = occupiedLots;

    // Simulate ARIMA-like forecast for 12 months (linear trend)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const historical = [65, 68, 70, 72, 75, 78, 80, 83, 85, 86, 88, 90]; // demo %
    const trend = 1.2;
    let forecast = [];
    for (let i = 0; i < 12; i++) {
        let val = historical[11] + (i + 1) * trend;
        forecast.push(Math.min(100, Math.round(val)));
    }

    const ctx = document.getElementById('forecastChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Predicted Occupancy (%)',
                data: forecast,
                borderColor: '#2c5e47',
                backgroundColor: 'rgba(44,94,71,0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: { responsive: true, maintainAspectRatio: true }
    });

    const forecastYears = [2026, 2027, 2028, 2029, 2030];
    const forecastTable = document.getElementById('forecastTableBody');
    forecastTable.innerHTML = forecastYears.map(year => {
        let predOcc = Math.min(100, Math.round(occupancyRate + ((year - 2026) * 6)));
        let avail = Math.max(0, totalLots - Math.round(totalLots * predOcc / 100));
        return `<tr><td>${year}</td><td>${predOcc}%</td><td>${avail}</td><td>${predOcc}%</td></tr>`;
    }).join('');

    const nextYearPred = Math.min(100, Math.round(occupancyRate + 6));
    document.getElementById('predictedOccupancy').innerText = nextYearPred + '%';
});
