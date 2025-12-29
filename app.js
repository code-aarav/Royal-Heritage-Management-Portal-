// State Management
let hotelData = {
    rooms: JSON.parse(localStorage.getItem('hms_rooms')) || [
        { id: '101', type: 'Single Deluxe', price: 4500, status: 'available' },
        { id: '102', type: 'Double Deluxe', price: 7500, status: 'occupied' },
        { id: '103', type: 'Presidential Suite', price: 25000, status: 'available' },
        { id: '104', type: 'Standard Queen', price: 3200, status: 'cleaning' },
    ],
    bookings: JSON.parse(localStorage.getItem('hms_bookings')) || [
        { guest: 'John Doe', room: '102', checkIn: '2025-12-25', checkOut: '2025-12-30', total: 37500, status: 'Confirmed' }
    ],
    guests: JSON.parse(localStorage.getItem('hms_guests')) || [
        { id: 'G-001', name: 'John Doe', email: 'john@example.com', phone: '9876543210', visits: 3 },
        { id: 'G-002', name: 'Jane Smith', email: 'jane@example.com', phone: '9876543211', visits: 1 }
    ],
    staff: JSON.parse(localStorage.getItem('hms_staff')) || [
        { name: 'Sarah Miller', position: 'Front Desk Manager', contact: '+91 9988776655', shift: 'Morning' },
        { name: 'David Wilson', position: 'Chef de Cuisine', contact: '+91 9988776644', shift: 'Evening' }
    ],
    roomTypes: JSON.parse(localStorage.getItem('hms_roomTypes')) || ['Single Deluxe', 'Double Deluxe', 'Presidential Suite', 'Standard Queen'],
    positions: JSON.parse(localStorage.getItem('hms_positions')) || ['Front Desk Manager', 'Chef de Cuisine', 'Housekeeper', 'Security']
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initUI();
    renderAll();
    initCharts();
});

function checkAuth() {
    const isLoggedIn = localStorage.getItem('hms_isLoggedIn') === 'true';
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.querySelector('.app-container');

    if (isLoggedIn) {
        if (loginScreen) loginScreen.style.display = 'none';
        if (appContainer) appContainer.style.display = 'flex';
    } else {
        if (loginScreen) loginScreen.style.display = 'flex';
        if (appContainer) appContainer.style.display = 'none';
    }
}

function initUI() {
    // Nav Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (e.currentTarget.dataset.section) {
                e.preventDefault();
                switchSection(e.currentTarget.dataset.section);

                navLinks.forEach(l => l.classList.remove('active'));
                e.currentTarget.classList.add('active');
            }
        });
    });

    // Forms
    document.getElementById('roomForm').addEventListener('submit', handleAddRoom);
    document.getElementById('bookingForm').addEventListener('submit', handleAddBooking);
    document.getElementById('staffForm').addEventListener('submit', handleAddStaff);
    document.getElementById('guestForm').addEventListener('submit', handleAddGuest);
    document.getElementById('roomTypeForm').addEventListener('submit', handleAddRoomType);
    document.getElementById('positionForm').addEventListener('submit', handleAddPosition);
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('hotel-info-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = document.getElementById('setting-hotel-name').value;
        document.querySelectorAll('.logo-text').forEach(el => el.textContent = newName);
        alert('Hotel Information Updated!');
    });

    // Logout
    document.getElementById('logout-link').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to log out?')) {
            localStorage.setItem('hms_isLoggedIn', 'false');
            checkAuth();
        }
    });

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('hms_theme') || 'light';

    if (currentTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
    }

    themeBtn.addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('hms_theme', 'light');
            themeBtn.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('hms_theme', 'dark');
            themeBtn.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
        }
        // Redraw charts to update colors
        initCharts();
    });

    // Update Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', options);

    // Mobile Navigation
    const mobileToggle = document.getElementById('mobile-toggle');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
            sidebarOverlay.classList.add('active');
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        });
    }
}

function switchSection(sectionId) {
    document.querySelectorAll('.section-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add('active');
        const title = sectionId === 'dashboard' ? 'Dashboard Overview' :
            sectionId.charAt(0).toUpperCase() + sectionId.slice(1) + ' Management';
        document.getElementById('section-title').textContent = title;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Close sidebar on mobile after clicking
        if (window.innerWidth <= 768) {
            document.querySelector('.sidebar').classList.remove('active');
            document.getElementById('sidebar-overlay').classList.remove('active');
        }
    }
}

// Capitalize helper
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function saveData() {
    localStorage.setItem('hms_rooms', JSON.stringify(hotelData.rooms));
    localStorage.setItem('hms_bookings', JSON.stringify(hotelData.bookings));
    localStorage.setItem('hms_guests', JSON.stringify(hotelData.guests));
    localStorage.setItem('hms_staff', JSON.stringify(hotelData.staff));
    localStorage.setItem('hms_roomTypes', JSON.stringify(hotelData.roomTypes));
    localStorage.setItem('hms_positions', JSON.stringify(hotelData.positions));
}

function renderAll() {
    renderRooms();
    renderBookings();
    renderGuests();
    renderStaff();
    renderSettings();
    updateDashboardStats();
}

function renderRooms() {
    const tbody = document.getElementById('roomsBody');
    const select = document.getElementById('bookingRoom');
    const typeSelect = document.getElementById('roomType');

    tbody.innerHTML = '';
    select.innerHTML = '<option value="">Select a Room</option>';
    typeSelect.innerHTML = '';

    hotelData.roomTypes.forEach(type => {
        typeSelect.innerHTML += `<option value="${type}">${type}</option>`;
    });

    hotelData.rooms.forEach(room => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${room.id}</td>
            <td>${room.type}</td>
            <td>₹${parseInt(room.price).toLocaleString('en-IN')}</td>
            <td><span class="status-badge status-${room.status}">${cap(room.status)}</span></td>
            <td>
                <button class="btn-icon" onclick="deleteRoom('${room.id}')"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);

        if (room.status === 'available') {
            const opt = document.createElement('option');
            opt.value = room.id;
            opt.textContent = `Room ${room.id} - ${room.type}`;
            select.appendChild(opt);
        }
    });
}

function renderBookings() {
    const tbody = document.getElementById('bookingsBody');
    tbody.innerHTML = '';

    hotelData.bookings.forEach((booking, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${booking.guest}</td>
            <td>#${booking.room}</td>
            <td>${booking.checkIn}</td>
            <td>${booking.checkOut}</td>
            <td>₹${parseInt(booking.total).toLocaleString('en-IN')}</td>
            <td><span class="status-badge status-available">${booking.status}</span></td>
            <td>
                <button class="btn-icon" onclick="deleteBooking(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderStaff() {
    const tbody = document.getElementById('staffBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    hotelData.staff.forEach((member, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${member.name}</td>
            <td>${member.position}</td>
            <td>${member.contact}</td>
            <td>${member.shift}</td>
            <td>
                <button class="btn-icon" onclick="deleteStaff(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderGuests() {
    const tbody = document.getElementById('guestsBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    hotelData.guests.forEach((guest, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${guest.id}</td>
            <td>${guest.name}</td>
            <td>${guest.email}</td>
            <td>${guest.phone}</td>
            <td>${guest.visits}</td>
            <td>
                <button class="btn-icon" onclick="deleteGuest(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Form Handlers
function handleAddRoom(e) {
    e.preventDefault();
    const newRoom = {
        id: document.getElementById('roomNumber').value,
        type: document.getElementById('roomType').value,
        price: document.getElementById('roomPrice').value,
        status: document.getElementById('roomStatus').value
    };
    hotelData.rooms.push(newRoom);
    saveData();
    renderAll();
    closeModal();
    e.target.reset();
}

function handleAddBooking(e) {
    e.preventDefault();
    const roomId = document.getElementById('bookingRoom').value;
    const room = hotelData.rooms.find(r => r.id === roomId);

    const checkIn = new Date(document.getElementById('checkIn').value);
    const checkOut = new Date(document.getElementById('checkOut').value);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    const newBooking = {
        guest: document.getElementById('guestName').value,
        room: roomId,
        checkIn: document.getElementById('checkIn').value,
        checkOut: document.getElementById('checkOut').value,
        total: room ? room.price * diffDays : 0,
        status: 'Confirmed'
    };

    hotelData.bookings.push(newBooking);

    // Update room status
    if (room) room.status = 'occupied';

    saveData();
    renderAll();
    closeModal();
    e.target.reset();
}

function handleAddStaff(e) {
    e.preventDefault();
    const newStaff = {
        name: document.getElementById('staffName').value,
        position: document.getElementById('staffPosition').value,
        contact: '+91 ' + Math.floor(Math.random() * 900 + 100) + ' 555 ' + Math.floor(Math.random() * 9000 + 1000),
        shift: document.getElementById('staffShift').value
    };
    hotelData.staff.push(newStaff);
    saveData();
    renderAll();
    closeModal();
    e.target.reset();
}

function handleAddGuest(e) {
    e.preventDefault();
    const newGuest = {
        id: 'G-' + Math.floor(Math.random() * 900 + 100),
        name: document.getElementById('regGuestName').value,
        email: document.getElementById('regGuestEmail').value,
        phone: document.getElementById('regGuestPhone').value,
        visits: 1
    };
    hotelData.guests.push(newGuest);
    saveData();
    renderAll();
    closeModal();
    e.target.reset();
}

function handleAddRoomType(e) {
    e.preventDefault();
    const newType = document.getElementById('typeName').value;
    if (newType && !hotelData.roomTypes.includes(newType)) {
        hotelData.roomTypes.push(newType);
        saveData();
        renderAll();
        closeModal();
        e.target.reset();
    }
}

function handleAddPosition(e) {
    e.preventDefault();
    const newPos = document.getElementById('posName').value;
    if (newPos && !hotelData.positions.includes(newPos)) {
        hotelData.positions.push(newPos);
        saveData();
        renderAll();
        closeModal();
        e.target.reset();
    }
}

// Delete functions
window.deleteRoom = (id) => {
    hotelData.rooms = hotelData.rooms.filter(r => r.id !== id);
    saveData();
    renderAll();
};

window.deleteBooking = (index) => {
    hotelData.bookings.splice(index, 1);
    saveData();
    renderAll();
};

window.deleteGuest = (index) => {
    hotelData.guests.splice(index, 1);
    saveData();
    renderAll();
};

window.deleteStaff = (index) => {
    hotelData.staff.splice(index, 1);
    saveData();
    renderAll();
};

window.deleteRoomType = (index) => {
    hotelData.roomTypes.splice(index, 1);
    saveData();
    renderAll();
};

window.deletePosition = (index) => {
    hotelData.positions.splice(index, 1);
    saveData();
    renderAll();
};

function renderSettings() {
    const typesList = document.getElementById('room-types-list');
    const posList = document.getElementById('positions-list');
    const staffPosSelect = document.getElementById('staffPosition');

    if (!typesList || !posList) return;

    typesList.innerHTML = '';
    hotelData.roomTypes.forEach((type, index) => {
        typesList.innerHTML += `
            <li>
                <span>${type}</span>
                <button class="btn-icon" onclick="deleteRoomType(${index})"><i class="fas fa-trash"></i></button>
            </li>
        `;
    });

    posList.innerHTML = '';
    staffPosSelect.innerHTML = '';
    hotelData.positions.forEach((pos, index) => {
        posList.innerHTML += `
            <li>
                <span>${pos}</span>
                <button class="btn-icon" onclick="deletePosition(${index})"><i class="fas fa-trash"></i></button>
            </li>
        `;
        staffPosSelect.innerHTML += `<option value="${pos}">${pos}</option>`;
    });
}

// Modal Logic
window.openModal = (modalId) => {
    document.getElementById('modalOverlay').classList.add('active');
    document.querySelectorAll('.modal-content').forEach(m => m.style.display = 'none');
    document.getElementById(modalId).style.display = 'block';
};

window.closeModal = () => {
    document.getElementById('modalOverlay').classList.remove('active');
};

// Dashboard Stats
function updateDashboardStats() {
    const statsValue = document.querySelectorAll('.stat-value');
    const statsTrend = document.querySelectorAll('.stat-trend');
    if (statsValue.length < 4) return;

    const totalRev = hotelData.bookings.reduce((sum, b) => sum + b.total, 0);
    const occupiedCount = hotelData.rooms.filter(r => r.status === 'occupied').length;
    const occupancy = Math.round((occupiedCount / hotelData.rooms.length) * 100) || 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const checkingOutToday = hotelData.bookings.filter(b => b.checkOut === todayStr).length;

    statsValue[0].textContent = `₹${totalRev.toLocaleString('en-IN')}`;
    statsValue[1].textContent = `${occupancy}%`;
    statsValue[2].textContent = hotelData.bookings.length;
    statsValue[3].textContent = `₹${Math.round(totalRev * 0.74).toLocaleString('en-IN')}`;

    if (statsTrend[2]) statsTrend[2].textContent = `${checkingOutToday} checking out today`;
}

// Charts Initialization
function initCharts() {
    const ctxOccupancy = document.getElementById('occupancyChart').getContext('2d');
    new Chart(ctxOccupancy, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Occupancy',
                data: [65, 59, 80, 81, 76, 95, 84],
                fill: true,
                backgroundColor: 'rgba(30, 58, 138, 0.05)',
                borderColor: '#1e3a8a',
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: '#1e3a8a'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { backgroundColor: '#1e293b' }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255,255,255,0.03)' },
                    ticks: { color: '#94a3b8', font: { size: 10 } },
                    beginAtZero: true
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8', font: { size: 10 } }
                }
            }
        }
    });

    const ctxRoom = document.getElementById('roomChart').getContext('2d');
    new Chart(ctxRoom, {
        type: 'doughnut',
        data: {
            labels: ['Deluxe', 'Suite', 'Std'],
            datasets: [{
                data: [45, 15, 40],
                backgroundColor: ['#1e3a8a', '#1e40af', '#3b82f6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 10 }
                }
            }
        }
    });

    // Analytics Revenue Flow Chart
    const ctxFlow = document.getElementById('revenueFlowChart');
    if (ctxFlow) {
        new Chart(ctxFlow, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Revenue',
                    data: [42000, 58000, 49000, 96000],
                    backgroundColor: '#1e3a8a',
                    borderRadius: 6,
                    hoverBackgroundColor: '#1e40af'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255,255,255,0.03)' },
                        ticks: { color: '#94a3b8', callback: (value) => '₹' + value.toLocaleString('en-IN') }
                    },
                    x: { ticks: { color: '#94a3b8' } }
                }
            }
        });
    }
}

function handleLogin(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin') {
        localStorage.setItem('hms_isLoggedIn', 'true');
        checkAuth();
        e.target.reset();
    } else {
        alert('Invalid credentials! Hint: use admin/admin');
    }
}
