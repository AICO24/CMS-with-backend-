document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    const alertBox = document.getElementById('alert');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        alertBox.classList.remove('show');
        
        if (!username || !password) {
            alertBox.textContent = 'Please fill all fields';
            alertBox.classList.add('show');
            return;
        }

        try {
            const response = await fetch('../pages/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, role })
            });
            const data = await response.json();
            if (response.ok && data.success) {
                // Redirect based on role
                if (data.user.role === 'admin') {
                    window.location.href = 'dashboard_admin.php';
                } else {
                    window.location.href = 'dashboard_staff.php';
                }
            } else {
                alertBox.textContent = data.error || 'Login failed';
                alertBox.classList.add('show');
            }
        } catch (err) {
            alertBox.textContent = 'Network error. Please try again.';
            alertBox.classList.add('show');
        }
    });
});
