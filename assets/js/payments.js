// ============================================
// PAYMENT RECORDING MODULE
// Temporary in‑memory storage (resets on refresh)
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

    // ---------- TEMPORARY DEMO DATA ----------
    let payments = [
        { id: 1, receiptNumber: 'RCP-1001', date: '2026-05-01', type: 'Lot Purchase', refId: 'A-125', amount: 5500, method: 'Cash', notes: '' },
        { id: 2, receiptNumber: 'RCP-1002', date: '2026-05-10', type: 'Burial Service', refId: 'S-001', amount: 8500, method: 'Card', notes: '' },
        { id: 3, receiptNumber: 'RCP-1003', date: '2026-05-15', type: 'Cremation Service', refId: 'C-001', amount: 3500, method: 'Bank Transfer', notes: '' },
    ];
    let nextId = 4;

    function generateReceiptNumber() {
        return 'RCP-' + Date.now();
    }

    function renderStats() {
        const total = payments.length;
        const totalRev = payments.reduce((sum, p) => sum + p.amount, 0);
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const monthlyRev = payments.filter(p => {
            const d = new Date(p.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        }).reduce((sum, p) => sum + p.amount, 0);

        document.getElementById('totalPayments').innerText = total;
        document.getElementById('totalRevenue').innerText = `₱ ${totalRev.toLocaleString()}`;
        document.getElementById('monthlyRevenue').innerText = `₱ ${monthlyRev.toLocaleString()}`;
    }

    function renderTable() {
        const tbody = document.getElementById('paymentsTableBody');
        if (payments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7">No payment records found.</td></tr>';
            return;
        }
        tbody.innerHTML = payments.map(p => `
            <tr data-id="${p.id}">
                <td>${p.receiptNumber}</td>
                <td>${p.date}</td>
                <td>${p.type}</td>
                <td>${p.refId}</td>
                <td>₱ ${p.amount.toLocaleString()}</td>
                <td>${p.method}</td>
                <td class="action-buttons">
                    <button class="btn-edit-payment"><i class="fas fa-pen"></i></button>
                    <button class="btn-delete-payment"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');

        document.querySelectorAll('.btn-edit-payment').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.closest('tr').dataset.id);
                openEditModal(id);
            });
        });
        document.querySelectorAll('.btn-delete-payment').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.closest('tr').dataset.id);
                if (confirm('Delete this payment? This action is temporary.')) {
                    payments = payments.filter(p => p.id !== id);
                    render();
                }
            });
        });
    }

    function render() {
        renderStats();
        renderTable();
    }

    function openAddModal() {
        document.getElementById('modalTitle').innerText = 'Record Payment';
        document.getElementById('paymentForm').reset();
        document.getElementById('paymentId').value = '';
        document.getElementById('paymentDate').valueAsDate = new Date();
        document.getElementById('paymentModal').style.display = 'flex';
    }

    function openEditModal(id) {
        const p = payments.find(p => p.id === id);
        if (!p) return;
        document.getElementById('modalTitle').innerText = 'Edit Payment';
        document.getElementById('paymentId').value = p.id;
        document.getElementById('transType').value = p.type;
        document.getElementById('referenceId').value = p.refId;
        document.getElementById('amount').value = p.amount;
        document.getElementById('method').value = p.method;
        document.getElementById('paymentDate').value = p.date;
        document.getElementById('notes').value = p.notes;
        document.getElementById('paymentModal').style.display = 'flex';
    }

    function savePayment(event) {
        event.preventDefault();
        const id = document.getElementById('paymentId').value;
        const newPayment = {
            type: document.getElementById('transType').value,
            refId: document.getElementById('referenceId').value,
            amount: parseFloat(document.getElementById('amount').value),
            method: document.getElementById('method').value,
            date: document.getElementById('paymentDate').value,
            notes: document.getElementById('notes').value,
        };
        if (id) {
            const index = payments.findIndex(p => p.id == id);
            if (index !== -1) {
                payments[index] = { ...payments[index], ...newPayment };
            }
        } else {
            newPayment.id = nextId++;
            newPayment.receiptNumber = generateReceiptNumber();
            payments.push(newPayment);
        }
        document.getElementById('paymentModal').style.display = 'none';
        render();
    }

    document.getElementById('openAddModal').addEventListener('click', openAddModal);
    document.getElementById('paymentForm').addEventListener('submit', savePayment);
    document.querySelector('.close').addEventListener('click', () => document.getElementById('paymentModal').style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('paymentModal')) {
            document.getElementById('paymentModal').style.display = 'none';
        }
    });

    render();
});
