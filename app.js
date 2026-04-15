/**
 * AutoFleet Premium JS Logic
 */

// Mock Data Initial State
let vehicles = [
    { id: '1', plate: 'KXO-9281', brand: 'Toyota', model: 'Corolla', year: 2023, status: 'Disponível' },
    { id: '2', plate: 'PZQ-1029', brand: 'Honda', model: 'Civic', year: 2022, status: 'Em Uso' },
    { id: '3', plate: 'JJA-5544', brand: 'Chevrolet', model: 'S10', year: 2020, status: 'Em Manutenção' },
    { id: '4', plate: 'MNO-8877', brand: 'Volkswagen', model: 'Nivus', year: 2024, status: 'Disponível' }
];

let selectedVehicleIds = [];

let activities = [
    { id: 1, text: 'Toyota Corolla (KXO-9281) adicionado à frota.', time: 'Hoje, 09:30' },
    { id: 2, text: 'Honda Civic (PZQ-1029) saiu para viagem.', time: 'Ontem, 14:15' },
    { id: 3, text: 'Chevrolet S10 (JJA-5544) entrou em manutenção.', time: '12 Abr, 10:00' }
];

let users = [
    { id: '1', name: 'Alex Santos', email: 'alex@empresa.com', role: 'Administrador', status: 'Ativo', username: 'admin', password: '123' },
    { id: '2', name: 'Maria Silva', email: 'maria@empresa.com', role: 'Gestor de Frota', status: 'Ativo', username: 'maria', password: '123' },
    { id: '3', name: 'João Carlos', email: 'joao@empresa.com', role: 'Motorista', status: 'Inativo' }
];

let movements = [
    { id: '1', vehicleId: '1', type: 'Entrada', date: '2026-04-14', time: '08:30', driver: 'João Carlos' },
    { id: '2', vehicleId: '2', type: 'Saída', date: '2026-04-14', time: '10:15', driver: 'Carlos Alberto' }
];

// DOM Elements
const body = document.body;
const themeToggle = document.getElementById('theme-toggle');
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');
const modalOverlay = document.getElementById('vehicle-modal');
const vehicleForm = document.getElementById('vehicle-form');
const vehicleTableBody = document.getElementById('vehicle-table-body');
const activityList = document.getElementById('activity-list');

const userModalOverlay = document.getElementById('user-modal');
const userForm = document.getElementById('user-form');
const userTableBody = document.getElementById('user-table-body');

const movementModalOverlay = document.getElementById('movement-modal');
const movementForm = document.getElementById('movement-form');
const movementTableBody = document.getElementById('movement-table-body');
const movementVehicleSelect = document.getElementById('movement-vehicle');

const maintenanceModalOverlay = document.getElementById('maintenance-modal');
const maintenanceForm = document.getElementById('maintenance-form');
const maintenanceTableBody = document.getElementById('maintenance-table-body');
const maintenanceVehicleSelect = document.getElementById('maintenance-vehicle');

const reportModalOverlay = document.getElementById('report-modal');
const reportTableBody = document.getElementById('report-table-body');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statAvailable = document.getElementById('stat-available');
const statMaintenance = document.getElementById('stat-maintenance');

let maintenances = [
    { id: '1', vehicleId: '3', date: '2026-04-12', reason: 'Revisão elétrica (preventiva)', location: 'Oficina Central XPTO', os: 'OS-90210', status: 'Em Andamento' }
];

// --- PERSISTENCE LOGIC ---
function saveToStorage() {
    localStorage.setItem('fleet_vehicles', JSON.stringify(vehicles));
    localStorage.setItem('fleet_users', JSON.stringify(users));
    localStorage.setItem('fleet_movements', JSON.stringify(movements));
    localStorage.setItem('fleet_maintenances', JSON.stringify(maintenances));
    localStorage.setItem('fleet_activities', JSON.stringify(activities));
    
    // Dispara sincronização com o servidor (Background)
    syncAllToServer();
}

async function syncAllToServer() {
    updateSyncStatus('syncing');
    try {
        const categories = [
            { id: 'vehicles', data: vehicles },
            { id: 'users', data: users },
            { id: 'movements', data: movements },
            { id: 'maintenances', data: maintenances },
            { id: 'activities', data: activities }
        ];

        for (const cat of categories) {
            await fetch('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category: cat.id, data: cat.data })
            });
        }
        updateSyncStatus('success');
    } catch (err) {
        console.error("Erro na sincronização:", err);
        updateSyncStatus('error');
    }
}

async function loadFromServer() {
    updateSyncStatus('syncing');
    try {
        const response = await fetch('api.php');
        const cloudData = await response.json();
        
        if (cloudData.vehicles) vehicles = cloudData.vehicles;
        if (cloudData.users) users = cloudData.users;
        if (cloudData.movements) movements = cloudData.movements;
        if (cloudData.maintenances) maintenances = cloudData.maintenances;
        if (cloudData.activities) activities = cloudData.activities;
        
        // Atualiza o local com os dados da nuvem
        saveToStorage(); 
        updateSyncStatus('success');
    } catch (err) {
        console.error("Erro ao carergar dados:", err);
        updateSyncStatus('error');
    }
}

function updateSyncStatus(status) {
    const icon = document.getElementById('sync-icon');
    const text = document.getElementById('sync-text');
    if (!icon || !text) return;

    if (status === 'syncing') {
        icon.className = 'ph ph-cloud-arrow-up';
        icon.style.color = 'var(--info)';
        text.textContent = 'Sincronizando...';
    } else if (status === 'success') {
        icon.className = 'ph ph-cloud-check';
        icon.style.color = 'var(--success)';
        text.textContent = 'Sincronizado';
    } else if (status === 'error') {
        icon.className = 'ph ph-cloud-warning';
        icon.style.color = 'var(--danger)';
        text.textContent = 'Erro de Conexão';
    }
}

function loadFromStorage() {
    const savedVehicles = localStorage.getItem('fleet_vehicles');
    const savedUsers = localStorage.getItem('fleet_users');
    const savedMovements = localStorage.getItem('fleet_movements');
    const savedMaintenances = localStorage.getItem('fleet_maintenances');
    const savedActivities = localStorage.getItem('fleet_activities');

    if (savedVehicles) vehicles = JSON.parse(savedVehicles);
    if (savedUsers) users = JSON.parse(savedUsers);
    if (savedMovements) movements = JSON.parse(savedMovements);
    if (savedMaintenances) maintenances = JSON.parse(savedMaintenances);
    if (savedActivities) activities = JSON.parse(savedActivities);
}

// Initial Setup
document.addEventListener('DOMContentLoaded', async () => {
    loadFromStorage(); // Fallback imediato
    initTheme();
    setupNavigation();
    
    // Tenta carregar dados do servidor (MySQL)
    await loadFromServer();
    
    renderVehicles();
    renderUsers();
    renderMovements();
    renderMaintenances();
    populateVehicleSelects();
    renderActivities();
    updateStats();
    checkAuth();
});

// --- LOGIN LOGIC ---
const SYSTEM_USER = "admin";
const SYSTEM_PASSWORD = "123";

function checkAuth() {
    const loginOverlay = document.getElementById('login-overlay');
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        if(loginOverlay) loginOverlay.classList.remove('active');
        
        // Update user name in topbar
        const savedUser = sessionStorage.getItem('loggedUser');
        if (savedUser) {
            const userNameEl = document.querySelector('.user-name');
            if (userNameEl) userNameEl.textContent = savedUser;
        }
    }
}

const mainLoginForm = document.getElementById('login-form');
if (mainLoginForm) {
    mainLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('login-username').value.trim();
        const pwd = document.getElementById('login-password').value;
        const loginError = document.getElementById('login-error');
        const loginOverlay = document.getElementById('login-overlay');
        
        // Busca o usuário no array de usuários cadastrados
        const authenticatedUser = users.find(u => 
            u.username && u.username.toLowerCase() === user.toLowerCase() && u.password === pwd
        );
        
        if (authenticatedUser) {
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('loggedUser', authenticatedUser.name);
            sessionStorage.setItem('loggedUserRole', authenticatedUser.role);
            if(loginOverlay) loginOverlay.classList.remove('active');
            if(loginError) loginError.style.display = 'none';
            
            const userNameEl = document.querySelector('.user-name');
            if (userNameEl) userNameEl.textContent = authenticatedUser.name;
        } else {
            if(loginError) {
                loginError.textContent = 'Usuário ou senha incorretos.';
                loginError.style.display = 'block';
            }
        }
    });
}

function logout() {
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('loggedUser');
    window.location.reload();
}

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    }
}

themeToggle.addEventListener('click', () => {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    const text = themeToggle.querySelector('span');
    if (theme === 'dark') {
        icon.className = 'ph ph-sun';
        text.textContent = 'Modo Claro';
    } else {
        icon.className = 'ph ph-moon';
        text.textContent = 'Modo Escuro';
    }
}

// Navigation Management
function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Hide all views
            views.forEach(view => view.classList.remove('active'));
            
            // Show target view
            const targetId = item.getAttribute('data-target') + '-view';
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// Modal Management
function openVehicleModal(id = null) {
    const title = document.getElementById('modal-title');
    
    if (id) {
        title.textContent = 'Editar Veículo';
        const vehicle = vehicles.find(v => v.id === id);
        if (vehicle) {
            document.getElementById('vehicle-id').value = vehicle.id;
            document.getElementById('plate').value = vehicle.plate;
            document.getElementById('brand').value = vehicle.brand;
            document.getElementById('model').value = vehicle.model;
            document.getElementById('year').value = vehicle.year;
            document.getElementById('status').value = vehicle.status;
        }
    } else {
        title.textContent = 'Adicionar Veículo';
        vehicleForm.reset();
        document.getElementById('vehicle-id').value = '';
    }
    
    modalOverlay.classList.add('active');
}

function closeVehicleModal() {
    modalOverlay.classList.remove('active');
    vehicleForm.reset();
}

// Form Submission
vehicleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('vehicle-id').value;
    const plate = document.getElementById('plate').value.toUpperCase();
    const brand = document.getElementById('brand').value;
    const model = document.getElementById('model').value;
    const year = parseInt(document.getElementById('year').value);
    const status = document.getElementById('status').value;
    
    if (id) {
        // Edit
        const index = vehicles.findIndex(v => v.id === id);
        if (index !== -1) {
            vehicles[index] = { id, plate, brand, model, year, status };
            addActivity(`${brand} ${model} (${plate}) foi atualizado.`);
        }
    } else {
        // Add
        const newVehicle = {
            id: Date.now().toString(),
            plate,
            brand,
            model,
            year,
            status
        };
        vehicles.push(newVehicle);
        addActivity(`${brand} ${model} (${plate}) adicionado à frota.`);
    }
    
    closeVehicleModal();
    renderVehicles();
    updateStats();
    saveToStorage();
});

function deleteVehicle(id) {
    const userRole = sessionStorage.getItem('loggedUserRole');
    if (userRole !== 'Administrador') {
        alert('Apenas o Administrador pode remover veículos da frota.');
        return;
    }

    if (confirm('Tem certeza que deseja remover este veículo?')) {
        const vehicle = vehicles.find(v => v.id === id);
        vehicles = vehicles.filter(v => v.id !== id);
        addActivity(`${vehicle.brand} ${vehicle.model} (${vehicle.plate}) removido.`);
        renderVehicles();
        updateStats();
        saveToStorage();
    }
}

// Rendering Logic
function getStatusBadge(status) {
    let badgeClass = 'badge-success';
    let icon = 'check-circle';
    
    if (status === 'Em Uso') {
        badgeClass = 'badge-warning';
        icon = 'steering-wheel';
    } else if (status === 'Em Manutenção') {
        badgeClass = 'badge-danger';
        icon = 'wrench';
    }
    
    return `<span class="badge ${badgeClass}"><i class="ph ph-${icon}"></i> ${status}</span>`;
}

function renderVehicles() {
    vehicleTableBody.innerHTML = '';
    
    if(vehicles.length === 0) {
        vehicleTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Nenhum veículo cadastrado.</td></tr>`;
        return;
    }

    vehicles.forEach(vehicle => {
        const tr = document.createElement('tr');
        const isSelected = selectedVehicleIds.includes(vehicle.id);
        
        const userRole = sessionStorage.getItem('loggedUserRole');
        const deleteBtn = userRole === 'Administrador' ? `
            <button class="action-btn delete" onclick="deleteVehicle('${vehicle.id}')" title="Deletar">
                <i class="ph ph-trash"></i>
            </button>` : '';

        tr.innerHTML = `
            <td style="text-align: center;">
                <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleVehicleSelection('${vehicle.id}')">
            </td>
            <td><strong>${vehicle.plate}</strong></td>
            <td>${vehicle.brand} ${vehicle.model}</td>
            <td>${vehicle.year}</td>
            <td>${getStatusBadge(vehicle.status)}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="action-btn" onclick="printVehicleCard('${vehicle.id}')" title="Imprimir Cartão">
                        <i class="ph ph-printer"></i>
                    </button>
                    <button class="action-btn" onclick="openVehicleModal('${vehicle.id}')" title="Editar">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    ${deleteBtn}
                </div>
            </td>
        `;
        
        vehicleTableBody.appendChild(tr);
    });
    
    updateSelectedCount();
}

function toggleVehicleSelection(id) {
    if (selectedVehicleIds.includes(id)) {
        selectedVehicleIds = selectedVehicleIds.filter(vId => vId !== id);
    } else {
        selectedVehicleIds.push(id);
    }
    updateSelectedCount();
}

function toggleSelectAll() {
    const selectAllCheckbox = document.getElementById('select-all-vehicles');
    if (selectAllCheckbox.checked) {
        selectedVehicleIds = vehicles.map(v => v.id);
    } else {
        selectedVehicleIds = [];
    }
    renderVehicles();
}

function updateSelectedCount() {
    const btn = document.getElementById('btn-print-selected');
    const countSpan = document.getElementById('selected-count');
    const selectAllCheckbox = document.getElementById('select-all-vehicles');

    if (btn && countSpan) {
        countSpan.textContent = selectedVehicleIds.length;
        btn.style.display = selectedVehicleIds.length > 0 ? 'flex' : 'none';
    }

    if (selectAllCheckbox) {
        selectAllCheckbox.checked = selectedVehicleIds.length === vehicles.length && vehicles.length > 0;
    }
}

function renderActivities() {
    activityList.innerHTML = '';
    
    activities.slice(0, 5).forEach(activity => {
        const li = document.createElement('li');
        li.style.display = 'flex';
        li.style.flexDirection = 'column';
        li.style.alignItems = 'center';
        li.style.textAlign = 'center';
        li.style.marginBottom = '20px';
        
        li.innerHTML = `
            <div style="width: 8px; height: 8px; background: var(--accent); border-radius: 50%; margin-bottom: 8px;"></div>
            <div>
                <p style="font-size: 14px; color: var(--text-primary); font-weight: 500;">${activity.text}</p>
                <p style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${activity.time}</p>
            </div>
        `;
        
        activityList.appendChild(li);
    });
}

function addActivity(text) {
    activities.unshift({
        id: Date.now(),
        text: text,
        time: 'Agora mesmo'
    });
    renderActivities();
    saveToStorage();
}

function updateStats() {
    statTotal.textContent = vehicles.length;
    statAvailable.textContent = vehicles.filter(v => v.status === 'Disponível').length;
    statMaintenance.textContent = vehicles.filter(v => v.status === 'Em Manutenção').length;
}

// Search functionality
const searchInput = document.querySelector('.search-bar input');
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    
    const rows = vehicleTableBody.querySelectorAll('tr');
    rows.forEach(row => {
        if(row.cells.length > 1) { // Skip empty state row
            const plate = row.cells[0].textContent.toLowerCase();
            const model = row.cells[1].textContent.toLowerCase();
            
            if (plate.includes(term) || model.includes(term)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    });
    
    // Search for users
    const userRows = userTableBody.querySelectorAll('tr');
    userRows.forEach(row => {
        if(row.cells.length > 1) {
            const name = row.cells[0].textContent.toLowerCase();
            const email = row.cells[1].textContent.toLowerCase();
            if (name.includes(term) || email.includes(term)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    });
});

// --- USER MANAGEMENT LOGIC ---

function openUserModal(id = null) {
    const title = document.getElementById('user-modal-title');
    
    if (id) {
        title.textContent = 'Editar Usuário';
        const user = users.find(u => u.id === id);
        if (user) {
            document.getElementById('user-id').value = user.id;
            document.getElementById('user-name').value = user.name;
            document.getElementById('user-email').value = user.email;
            document.getElementById('user-role').value = user.role;
            document.getElementById('user-status').value = user.status;
            document.getElementById('user-username').value = user.username || '';
            document.getElementById('user-password').value = user.password || '';
        }
    } else {
        title.textContent = 'Adicionar Usuário';
        userForm.reset();
        document.getElementById('user-id').value = '';
    }
    
    userModalOverlay.classList.add('active');
}

function closeUserModal() {
    userModalOverlay.classList.remove('active');
    userForm.reset();
}

if (userForm) {
    userForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('user-id').value;
        const name = document.getElementById('user-name').value;
        const email = document.getElementById('user-email').value;
        const role = document.getElementById('user-role').value;
        const status = document.getElementById('user-status').value;
        const username = document.getElementById('user-username').value.trim();
        const password = document.getElementById('user-password').value;
        
        if (id) {
            const index = users.findIndex(u => u.id === id);
            if (index !== -1) {
                users[index] = { ...users[index], name, email, role, status, username, password };
                addActivity(`Usuário ${name} atualizado.`);
            }
        } else {
            const newUser = { id: Date.now().toString(), name, email, role, status, username, password };
            users.push(newUser);
            addActivity(`Novo usuário ${name} adicionado.`);
        }
        
        closeUserModal();
        renderUsers();
        saveToStorage();
    });
}

function deleteUser(id) {
    const userRole = sessionStorage.getItem('loggedUserRole');
    if (userRole !== 'Administrador') {
        alert('Apenas o Administrador pode remover usuários do sistema.');
        return;
    }

    if (confirm('Tem certeza que deseja remover este usuário?')) {
        const user = users.find(u => u.id === id);
        users = users.filter(u => u.id !== id);
        addActivity(`Usuário ${user.name} removido.`);
        renderUsers();
        saveToStorage();
    }
}

function getUserStatusBadge(status) {
    let badgeClass = status === 'Ativo' ? 'badge-success' : 'badge-danger';
    let icon = status === 'Ativo' ? 'user-check' : 'user-minus';
    return `<span class="badge ${badgeClass}"><i class="ph ph-${icon}"></i> ${status}</span>`;
}

function renderUsers() {
    if (!userTableBody) return;
    userTableBody.innerHTML = '';
    
    if(users.length === 0) {
        userTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Nenhum usuário cadastrado.</td></tr>`;
        return;
    }

    users.forEach(user => {
        const tr = document.createElement('tr');
        
        const userRole = sessionStorage.getItem('loggedUserRole');
        const deleteBtn = userRole === 'Administrador' ? `
            <button class="action-btn delete" onclick="deleteUser('${user.id}')" title="Deletar">
                <i class="ph ph-trash"></i>
            </button>` : '';

        tr.innerHTML = `
            <td><strong>${user.name}</strong></td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td>${getUserStatusBadge(user.status)}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="action-btn" onclick="openUserModal('${user.id}')" title="Editar">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    ${deleteBtn}
                </div>
            </td>
        `;
        
        userTableBody.appendChild(tr);
    });
}

// --- MOVEMENT MANAGEMENT LOGIC ---

function populateVehicleSelects() {
    const selects = [
        movementVehicleSelect, 
        typeof maintenanceVehicleSelect !== 'undefined' ? maintenanceVehicleSelect : null,
        document.getElementById('report-filter-plate')
    ];

    selects.forEach(sel => {
        if (sel) {
            const currentVal = sel.value;
            sel.innerHTML = sel.id === 'report-filter-plate' ? '<option value="all">Todas as Placas</option>' : '';
            vehicles.forEach(v => {
                const option = document.createElement('option');
                option.value = sel.id === 'report-filter-plate' ? v.plate : v.id;
                option.textContent = `${v.brand} ${v.model} (${v.plate})`;
                sel.appendChild(option);
            });
            if (currentVal) sel.value = currentVal;
        }
    });

    // Populate Drivers for Reports
    const driverSelect = document.getElementById('report-filter-driver');
    if (driverSelect) {
        const currentDriver = driverSelect.value;
        const drivers = [...new Set(movements.map(m => m.driver))].filter(d => d);
        driverSelect.innerHTML = '<option value="all">Todos os Motoristas</option>';
        drivers.forEach(d => {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            driverSelect.appendChild(option);
        });
        if (currentDriver) driverSelect.value = currentDriver;
    }
}

function openMovementModal(id = null) {
    const title = document.getElementById('movement-modal-title');
    
    // Refresh vehicles in select in case they changed
    populateVehicleSelects();
    
    if (id) {
        title.textContent = 'Editar Movimentação';
        const movement = movements.find(m => m.id === id);
        if (movement) {
            document.getElementById('movement-id').value = movement.id;
            document.getElementById('movement-vehicle').value = movement.vehicleId;
            document.getElementById('movement-type').value = movement.type;
            document.getElementById('movement-date').value = movement.date;
            document.getElementById('movement-time').value = movement.time;
            document.getElementById('movement-driver').value = movement.driver;
        }
    } else {
        title.textContent = 'Registrar Movimentação';
        movementForm.reset();
        document.getElementById('movement-id').value = '';
        
        // Auto-fill current date/time
        const now = new Date();
        const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        document.getElementById('movement-date').value = localDate;
        document.getElementById('movement-time').value = now.toTimeString().slice(0,5);
    }
    
    movementModalOverlay.classList.add('active');
}

function closeMovementModal() {
    movementModalOverlay.classList.remove('active');
    movementForm.reset();
}

if (movementForm) {
    movementForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('movement-id').value;
        const vehicleId = document.getElementById('movement-vehicle').value;
        const type = document.getElementById('movement-type').value;
        const date = document.getElementById('movement-date').value;
        const time = document.getElementById('movement-time').value;
        const driver = document.getElementById('movement-driver').value;
        
        const vehicle = vehicles.find(v => v.id === vehicleId);
        const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.plate})` : 'Veículo Desconhecido';
        
        if (id) {
            const index = movements.findIndex(m => m.id === id);
            if (index !== -1) {
                movements[index] = { id, vehicleId, type, date, time, driver };
                addActivity(`Registro de ${type.toLowerCase()} atualizado para ${vehicleName}.`);
            }
        } else {
            const newMovement = { id: Date.now().toString(), vehicleId, type, date, time, driver };
            movements.push(newMovement);
            addActivity(`${type} registrada: ${vehicleName} às ${time}.`);
            
            // Optionally update vehicle status
            if (vehicle) {
                vehicle.status = type === 'Entrada' ? 'Disponível' : 'Em Uso';
                renderVehicles();
                updateStats();
            }
        }
        
        closeMovementModal();
        renderMovements();
        saveToStorage();
    });
}

function deleteMovement(id) {
    const userRole = sessionStorage.getItem('loggedUserRole');
    if (userRole !== 'Administrador') {
        alert('Apenas o Administrador pode remover registros de movimentação.');
        return;
    }

    if (confirm('Tem certeza que deseja remover este registro de movimentação?')) {
        movements = movements.filter(m => m.id !== id);
        addActivity(`Registro de movimentação apagado.`);
        renderMovements();
        saveToStorage();
    }
}

function renderMovements() {
    if (!movementTableBody) return;
    movementTableBody.innerHTML = '';
    
    if(movements.length === 0) {
        movementTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Nenhuma movimentação registrada.</td></tr>`;
        return;
    }

    // Sort movements by date/time descending
    const sorted = [...movements].sort((a,b) => {
        return new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time);
    });

    sorted.forEach(movement => {
        const tr = document.createElement('tr');
        const vehicle = vehicles.find(v => v.id === movement.vehicleId);
        const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.plate})` : 'Veículo Removido';
        
        let typeBadge = movement.type === 'Entrada' 
            ? '<span class="badge badge-success"><i class="ph ph-sign-in"></i> Entrada</span>' 
            : '<span class="badge badge-warning"><i class="ph ph-sign-out"></i> Saída</span>';
        
        // Format date BR style
        const dateParts = movement.date.split('-');
        const dateStr = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : movement.date;

        const userRole = sessionStorage.getItem('loggedUserRole');
        const deleteBtn = userRole === 'Administrador' ? `
            <button class="action-btn delete" onclick="deleteMovement('${movement.id}')" title="Deletar">
                <i class="ph ph-trash"></i>
            </button>` : '';

        tr.innerHTML = `
            <td><strong>${dateStr} às ${movement.time}</strong></td>
            <td>${vehicleName}</td>
            <td>${typeBadge}</td>
            <td>${movement.driver}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="action-btn" onclick="openMovementModal('${movement.id}')" title="Editar">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    ${deleteBtn}
                </div>
            </td>
        `;
        
        movementTableBody.appendChild(tr);
    });
}

// --- PRINTING LOGIC ---

function printVehicleCard(id) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return;
    
    document.getElementById('print-plate').textContent = vehicle.plate;
    document.getElementById('print-model').textContent = `${vehicle.brand} ${vehicle.model}`;
    document.getElementById('print-year').textContent = vehicle.year;
    
    try {
        JsBarcode("#print-barcode", vehicle.plate, {
            format: "CODE128",
            lineColor: "#000",
            width: 2.5,
            height: 60,
            displayValue: true,
            fontSize: 16,
            margin: 10
        });
        
        // Small delay to ensure rendering before native print dialog blocks
        setTimeout(() => {
            window.print();
        }, 150);
    } catch(err) {
        console.error("Error generating barcode:", err);
        alert("Erro ao gerar o código de barras.");
    }
}

function printSelectedCards() {
    if (selectedVehicleIds.length === 0) return;
    
    const printSection = document.getElementById('print-section');
    printSection.innerHTML = '';
    
    selectedVehicleIds.forEach(id => {
        const vehicle = vehicles.find(v => v.id === id);
        if (!vehicle) return;
        
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card-print-layout';
        cardDiv.innerHTML = `
            <h2>Complexo Penal de Pirajuí</h2>
            <h3>Controle de Frota</h3>
            <div class="card-details">
                <p><strong>Placa:</strong> <span>${vehicle.plate}</span></p>
                <p><strong>Veículo:</strong> <span>${vehicle.brand} ${vehicle.model}</span></p>
                <p><strong>Ano:</strong> <span>${vehicle.year}</span></p>
            </div>
            <div class="barcode-container">
                <svg id="barcode-${vehicle.id}"></svg>
            </div>
        `;
        printSection.appendChild(cardDiv);
        
        JsBarcode(`#barcode-${vehicle.id}`, vehicle.plate, {
            format: "CODE128",
            lineColor: "#000",
            width: 2.2,
            height: 50,
            displayValue: true,
            fontSize: 14,
            margin: 5
        });
    });
    
    setTimeout(() => {
        window.print();
    }, 300);
}
let barcodeBuffer = '';
let barcodeTimeout;

document.addEventListener('keydown', (e) => {
    // If it's the Enter key and we have a reasonable barcode string
    if (e.key === 'Enter') {
        if (barcodeBuffer.length >= 7) {
            handleScan(barcodeBuffer.toUpperCase().trim());
        }
        barcodeBuffer = '';
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Debounce to ensure it is typed very fast (like a scanner)
        // Usually scanners type ~20ms per character. 100ms is a safe threshold.
        barcodeBuffer += e.key;
        clearTimeout(barcodeTimeout);
        barcodeTimeout = setTimeout(() => {
            barcodeBuffer = '';
        }, 100);
    }
});

function handleScan(scannedPlate) {
    // Normalize plate
    const normalizedScanned = scannedPlate.replace('-', '');
    
    // Find vehicle
    const vehicle = vehicles.find(v => v.plate.replace('-', '').toUpperCase() === normalizedScanned || v.plate.toUpperCase() === scannedPlate);
    
    if (vehicle) {
        openReportModal(vehicle);
    } else {
        alert(`Veículo não encontrado pela leitura do código: ${scannedPlate}`);
    }
}

function openReportModal(vehicle) {
    document.getElementById('report-plate').textContent = vehicle.plate;
    document.getElementById('report-model').textContent = `${vehicle.brand} ${vehicle.model} (${vehicle.year})`;
    document.getElementById('report-status').innerHTML = getStatusBadge(vehicle.status);
    
    if (reportTableBody) {
        reportTableBody.innerHTML = '';
        
        // Find movements for this vehicle
        const vMovements = movements.filter(m => m.vehicleId === vehicle.id)
            .sort((a,b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));
            
        if (vMovements.length === 0) {
            reportTableBody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-secondary); padding: 16px;">Sem movimentações registradas para este veículo.</td></tr>`;
        } else {
            vMovements.forEach(m => {
                const tr = document.createElement('tr');
                const typeColor = m.type === 'Entrada' ? 'color: var(--success)' : 'color: var(--warning)';
                tr.innerHTML = `
                    <td style="padding: 12px 16px; border-bottom: 1px solid var(--border-color);">${m.date.split('-').reverse().join('/')} ${m.time}</td>
                    <td style="padding: 12px 16px; font-weight: bold; border-bottom: 1px solid var(--border-color); ${typeColor}">${m.type}</td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid var(--border-color);">${m.driver}</td>
                `;
                reportTableBody.appendChild(tr);
            });
        }
    }
    
    if(reportModalOverlay) reportModalOverlay.classList.add('active');
}

function closeReportModal() {
    if(reportModalOverlay) reportModalOverlay.classList.remove('active');
}

// --- MAINTENANCE LOGIC ---

function openMaintenanceModal(id = null) {
    const title = document.getElementById('maintenance-modal-title');
    populateVehicleSelects();
    
    if (id) {
        title.textContent = 'Editar Manutenção';
        const maint = maintenances.find(m => m.id === id);
        if (maint) {
            document.getElementById('maintenance-id').value = maint.id;
            document.getElementById('maintenance-vehicle').value = maint.vehicleId;
            document.getElementById('maintenance-date').value = maint.date;
            document.getElementById('maintenance-reason').value = maint.reason;
            document.getElementById('maintenance-location').value = maint.location;
            document.getElementById('maintenance-os').value = maint.os;
            document.getElementById('maintenance-status').value = maint.status;
        }
    } else {
        title.textContent = 'Lançar Manutenção';
        if(maintenanceForm) maintenanceForm.reset();
        document.getElementById('maintenance-id').value = '';
        
        const now = new Date();
        const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        document.getElementById('maintenance-date').value = localDate;
    }
    
    if(maintenanceModalOverlay) maintenanceModalOverlay.classList.add('active');
}

function closeMaintenanceModal() {
    if(maintenanceModalOverlay) maintenanceModalOverlay.classList.remove('active');
    if(maintenanceForm) maintenanceForm.reset();
}

if (maintenanceForm) {
    maintenanceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('maintenance-id').value;
        const vehicleId = document.getElementById('maintenance-vehicle').value;
        const date = document.getElementById('maintenance-date').value;
        const reason = document.getElementById('maintenance-reason').value;
        const location = document.getElementById('maintenance-location').value;
        const os = document.getElementById('maintenance-os').value;
        const status = document.getElementById('maintenance-status').value;
        
        const vehicle = vehicles.find(v => v.id === vehicleId);
        
        if (id) {
            const index = maintenances.findIndex(m => m.id === id);
            if (index !== -1) {
                maintenances[index] = { id, vehicleId, date, reason, location, os, status };
                if(vehicle) {
                    vehicle.status = status === 'Em Andamento' ? 'Em Manutenção' : 'Disponível';
                }
                addActivity(`Registro de OS ${os} atualizado.`);
            }
        } else {
            const newMaint = { id: Date.now().toString(), vehicleId, date, reason, location, os, status };
            maintenances.push(newMaint);
            if(vehicle) {
                vehicle.status = status === 'Em Andamento' ? 'Em Manutenção' : 'Disponível';
                addActivity(`Veículo de placa ${vehicle.plate} enviado para Manutenção (OS: ${os}).`);
            }
        }
        
        renderVehicles();
        updateStats();
        closeMaintenanceModal();
        renderMaintenances();
        saveToStorage();
    });
}

function deleteMaintenance(id) {
    const userRole = sessionStorage.getItem('loggedUserRole');
    if (userRole !== 'Administrador') {
        alert('Apenas o Administrador pode remover registros de manutenção.');
        return;
    }

    if (confirm('Tem certeza que deseja remover este registro de manutenção?')) {
        maintenances = maintenances.filter(m => m.id !== id);
        renderMaintenances();
        updateStats();
        saveToStorage();
    }
}

function renderMaintenances() {
    if (!maintenanceTableBody) return;
    maintenanceTableBody.innerHTML = '';
    
    const activeMaintenances = maintenances.filter(m => m.status === 'Em Andamento');

    if(activeMaintenances.length === 0) {
        maintenanceTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">Sem manutenções em andamento no momento.</td></tr>`;
        return;
    }

    const sorted = [...activeMaintenances].sort((a,b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(maint => {
        const tr = document.createElement('tr');
        const vehicle = vehicles.find(v => v.id === maint.vehicleId);
        const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.plate})` : 'Veículo Desconhecido';
        
        let statusBadge = maint.status === 'Em Andamento' 
            ? '<span class="badge badge-warning" style="background-color: var(--warning-bg);"><i class="ph ph-wrench"></i> Em Andamento</span>' 
            : '<span class="badge badge-success"><i class="ph ph-check"></i> Concluída</span>';
        
        const dateParts = maint.date.split('-');
        const dateStr = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : maint.date;

        const userRole = sessionStorage.getItem('loggedUserRole');
        const deleteBtn = userRole === 'Administrador' ? `
            <button class="action-btn delete" onclick="deleteMaintenance('${maint.id}')" title="Deletar">
                <i class="ph ph-trash"></i>
            </button>` : '';

        tr.innerHTML = `
            <td><strong>${dateStr}</strong></td>
            <td>${vehicleName}</td>
            <td>${maint.reason}</td>
            <td>${maint.location}</td>
            <td>${maint.os}</td>
            <td>${statusBadge}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="action-btn" onclick="openMaintenanceModal('${maint.id}')" title="Editar">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    ${deleteBtn}
                </div>
            </td>
        `;
        
        maintenanceTableBody.appendChild(tr);
    });
}

// --- REPORTING LOGIC ---

function generateReport() {
    const start = document.getElementById('report-filter-start').value;
    const timeStart = document.getElementById('report-filter-time-start').value || '00:00';
    const end = document.getElementById('report-filter-end').value;
    const timeEnd = document.getElementById('report-filter-time-end').value || '23:59';
    const plate = document.getElementById('report-filter-plate').value;
    const driver = document.getElementById('report-filter-driver').value;
    const tableBody = document.getElementById('reports-table-body');

    if (!tableBody) return;
    tableBody.innerHTML = '';

    // Combine Movements and Maintenances for a Consolidated Report
    let combinedData = [];

    movements.forEach(m => {
        const v = vehicles.find(veh => veh.id === m.vehicleId);
        combinedData.push({
            date: m.date,
            time: m.time,
            plate: v ? v.plate : 'N/A',
            vehicle: v ? `${v.brand} ${v.model}` : 'Desconhecido',
            type: m.type,
            responsible: m.driver,
            status: '-'
        });
    });

    maintenances.forEach(m => {
        const v = vehicles.find(veh => veh.id === m.vehicleId);
        combinedData.push({
            date: m.date,
            time: '00:00',
            plate: v ? v.plate : 'N/A',
            vehicle: v ? `${v.brand} ${v.model}` : 'Desconhecido',
            type: `Manutenção: ${m.reason}`,
            responsible: `OS: ${m.os}`,
            status: m.status === 'Em Andamento' ? 'Na Oficina' : 'Concluída'
        });
    });

    // Filter by Date and Time
    const fullStart = start ? `${start}T${timeStart}` : null;
    const fullEnd = end ? `${end}T${timeEnd}` : null;

    if (fullStart) combinedData = combinedData.filter(d => `${d.date}T${d.time}` >= fullStart);
    if (fullEnd) combinedData = combinedData.filter(d => `${d.date}T${d.time}` <= fullEnd);
    
    // Filter by Plate
    if (plate !== 'all') combinedData = combinedData.filter(d => d.plate === plate);
    
    // Filter by Driver
    if (driver !== 'all') combinedData = combinedData.filter(d => d.responsible === driver);

    // Sort by Date
    combinedData.sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));

    if (combinedData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 40px; color: var(--text-secondary);">Nenhum dado encontrado para os filtros selecionados.</td></tr>';
        return;
    }

    combinedData.forEach(item => {
        const tr = document.createElement('tr');
        const dateStr = item.date.split('-').reverse().join('/');
        tr.innerHTML = `
            <td>${dateStr} ${item.time !== '00:00' ? item.time : ''}</td>
            <td><strong>${item.plate}</strong><br><small style="color: var(--text-secondary);">${item.vehicle}</small></td>
            <td>${item.type}</td>
            <td>${item.responsible}</td>
            <td style="font-weight: 500;">${item.status}</td>
        `;
        tableBody.appendChild(tr);
    });
}

function printFullReport() {
    const originalTitle = document.title;
    document.title = "Relatorio_Frota_Complexo_Pirajui_" + new Date().toISOString().split('T')[0];
    window.print();
    document.title = originalTitle;
}
