document.addEventListener('DOMContentLoaded', function () {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('toggleSidebar');
    const mobileQuery = window.matchMedia('(max-width: 768px)');

    function updateSidebarState() {
        if (!sidebar) {
            return;
        }
        if (mobileQuery.matches) {
            sidebar.classList.remove('collapsed');
        }
    }

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', function () {
            if (mobileQuery.matches) {
                sidebar.classList.toggle('open');
            } else {
                sidebar.classList.toggle('collapsed');
            }
        });
        mobileQuery.addEventListener('change', updateSidebarState);
        updateSidebarState();
    }

    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.sidebar-nav a').forEach(function (link) {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
});
