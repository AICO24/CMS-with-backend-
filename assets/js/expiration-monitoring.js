// ============================================
// EXPIRATION MONITORING MODULE
// Tracks lease expirations, with renewal simulation
// Temporary in-memory storage (resets on refresh)
// ============================================

document.addEventListener('DOMContentLoaded', function() {

    // ---------- SESSION & AUTH ----------
    const session = JSON.parse(localStorage.getItem('cemetery_session'));
    if (!session || !session.userId) {
        window.location.href = 'login.php';
        return;
    }

    document.getElementById('userName').innerText = session.fullName || session.username;
    document.getElementById('userRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';
    document.getElementById('sidebarUserName').innerText = session.fullName || session.username;
    document.getElementById('sidebarUserRole').innerText = session.role === 'admin' ? 'Administrator' : 'Staff';

    if (session.role !== 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('cemetery_session');
        window.location.href = 'login.php';
    });

    // ---------- DEMO LOTS WITH LEASE DATES (temporary, resets on refresh) ----------
    let lots = [
        { id: 1, lotNumber: 'A-125', section: 'Section A', type: 'Lawn Lot', leaseStart: '2016-06-01', leaseEnd: '2026-06-01', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 2, lotNumber: 'A-089', section: 'Section A', type: 'Lawn Lot', leaseStart: '2020-03-15', leaseEnd: '2025-03-15', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 3, lotNumber: 'B-087', section: 'Section B', type: 'Family Lot', leaseStart: '2018-07-20', leaseEnd: '2028-07-20', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 4, lotNumber: 'B-156', section: 'Section B', type: 'Family Lot', leaseStart: '2019-12-10', leaseEnd: '2024-12-10', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 5, lotNumber: 'C-234', section: 'Section C', type: 'Mausoleum', leaseStart: '2021-01-01', leaseEnd: '2026-01-01', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 6, lotNumber: 'D-001', section: 'Section D', type: 'Cremation Niche', leaseStart: '2022-08-01', leaseEnd: '2027-08-01', status: 'occupied', renewed: false, lastRenewalDate: null },
        { id: 7, lotNumber: 'D-156', section: 'Section D', type: 'Lawn Lot', leaseStart: '2015-05-05', leaseEnd: '2025-05-05', status: 'occupied', renewed: false, lastRenewalDate: null },
    ];

    let currentFilter = 'all'; // 'all', '30', '60', '90', 'renewed'

    // Helper: calculate days remaining from today
    function daysRemaining(endDateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const end = new Date(endDateStr);
        const diffTime = end - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    // Helper: determine status badge class
    function getStatusClass(days) {
        if (days < 0) return 'critical';      // expired
        if (days <= 30) return 'critical';
        if (days <= 60) return 'warning';
        if (days <= 90) return 'info';
        return '';
    }

    function getStatusText(days) {
        if (days < 0) return 'Expired';
        if (days <= 30) return `Expiring in ${days} days`;
        if (days <= 60) return `${days} days left`;
        if (days <= 90) return `${days} days left`;
        return 'Active';
    }

    // Render stats and table
    function render() {
        updateStats();
        renderTable();
    }

    function updateStats() {
        const today = new Date();
        today.setHours(0,0,0,0);
        let critical = 0, warning = 0, info = 0;
        lots.forEach(lot => {
            if (lot.renewed) return;
            const days = daysRemaining(lot.leaseEnd);
            if (days <= 30 && days >= 0) critical++;
            else if (days <= 60 && days > 30) warning++;
            else if (days <= 90 && days > 60) info++;
        });
        document.getElementById('criticalCount').innerText = critical;
        document.getElementById('warningCount').innerText = warning;
        document.getElementById('infoCount').innerText = info;
    }

    function renderTable() {
        let filtered = [...lots];
        if (currentFilter !== 'all') {
            if (currentFilter === 'renewed') {
                filtered = lots.filter(lot => lot.renewed === true);
            } else {
                const daysLimit = parseInt(currentFilter);
                filtered = lots.filter(lot => {
                    if (lot.renewed) return false;
                    const days = daysRemaining(lot.leaseEnd);
                    return days >= 0 && days <= daysLimit;
                });
            }
        }
        const tbody = document.getElementById('tableBody');
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">No lots match the selected filter.</td></tr>';
            return;
        }
        tbody.innerHTML = filtered.map(lot => {
            const days = daysRemaining(lot.leaseEnd);
            const statusClass = getStatusClass(days);
            const statusText = lot.renewed ? 'Renewed' : getStatusText(days);
            const displayStatus = lot.renewed ? 'renewed' : statusClass;
            return `
                <tr data-id="${lot.id}">
                    <td>${lot.lotNumber}</td>
                    <td>${lot.section}</td>
                    <td>${lot.type}</td>
                    <td>${lot.leaseStart}</td>
                    <td>${lot.leaseEnd}</td>
                    <td>${lot.renewed ? '—' : (days < 0 ? 'Expired' : days + ' days')}</td>
                    <td><span class="status-badge status-${displayStatus}">${statusText}</span></td>
                    <td>${!lot.renewed ? `<button class="btn-renew" data-id="${lot.id}">Renew Lease</button>` : '<span class="renewed-label">Renewed</span>'}</td>
                </tr>
            `;
        }).join('');

        // Attach renew button handlers
        document.querySelectorAll('.btn-renew').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lotId = parseInt(btn.getAttribute('data-id'));
                openRenewModal(lotId);
            });
        });
    }

    // Renew modal handling
    let currentRenewLotId = null;

    function openRenewModal(lotId) {
        const lot = lots.find(l => l.id === lotId);
        if (!lot) return;
        currentRenewLotId = lotId;
        document.getElementById('renewLotId').value = lotId;
        document.getElementById('renewLotNumber').value = lot.lotNumber;
        document.getElementById('renewEndDate').value = lot.leaseEnd;
        document.getElementById('renewFee').value = '';
        document.getElementById('renewModal').style.display = 'flex';
    }

    function renewLease(event) {
        event.preventDefault();
        const lotId = currentRenewLotId;
        const durationYears = parseInt(document.getElementById('renewDuration').value);
        const fee = parseFloat(document.getElementById('renewFee').value);
        if (isNaN(fee) || fee <= 0) {
            alert('Please enter a valid renewal fee.');
            return;
        }

        const lot = lots.find(l => l.id === lotId);
        if (lot) {
            // Calculate new end date: add duration years to current end date
            const currentEnd = new Date(lot.leaseEnd);
            const newEnd = new Date(currentEnd);
            newEnd.setFullYear(newEnd.getFullYear() + durationYears);
            const newEndStr = newEnd.toISOString().slice(0,10);
            lot.leaseEnd = newEndStr;
            lot.renewed = true;
            lot.lastRenewalDate = new Date().toISOString().slice(0,10);
            // You could also store renewal history, but for demo we just mark renewed
            console.log(`Renewed ${lot.lotNumber} for ${durationYears} years, fee $${fee}`);
        }
        document.getElementById('renewModal').style.display = 'none';
        render();
    }

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            render();
        });
    });

    // Modal close handlers
    document.querySelector('.close').addEventListener('click', () => document.getElementById('renewModal').style.display = 'none');
    document.getElementById('renewForm').addEventListener('submit', renewLease);
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('renewModal')) document.getElementById('renewModal').style.display = 'none';
    });

    // Initial render
    render();
});
