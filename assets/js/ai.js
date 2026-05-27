// AI Configuration Module – simulation only, no persistent storage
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

    // Slider value displays
    const priceSlider = document.getElementById('priceWeight');
    const priceValue = document.getElementById('priceWeightValue');
    const locationSlider = document.getElementById('locationWeight');
    const locationValue = document.getElementById('locationWeightValue');
    const typeSlider = document.getElementById('typeWeight');
    const typeValue = document.getElementById('typeWeightValue');

    function updatePrice() { priceValue.innerText = priceSlider.value + '%'; }
    function updateLocation() { locationValue.innerText = locationSlider.value + '%'; }
    function updateType() { typeValue.innerText = typeSlider.value + '%'; }

    priceSlider.addEventListener('input', updatePrice);
    locationSlider.addEventListener('input', updateLocation);
    typeSlider.addEventListener('input', updateType);

    updatePrice();
    updateLocation();
    updateType();

    // Save buttons – simulate alert (no actual storage)
    document.getElementById('saveRecommendationParams').addEventListener('click', () => {
        alert(`AI parameters saved:\nPrice weight: ${priceSlider.value}%\nLocation weight: ${locationSlider.value}%\nLot type weight: ${typeSlider.value}%`);
    });

    document.getElementById('saveForecastSettings').addEventListener('click', () => {
        const horizon = document.getElementById('forecastHorizon').value;
        const interval = document.getElementById('confidenceInterval').value;
        alert(`Forecast settings updated:\nHorizon: ${horizon} months\nConfidence interval: ${interval}%`);
    });
});

