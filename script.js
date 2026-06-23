// ============================================================
//  🔐 SISTEM LOGIN
// ============================================================

// Konfigurasi User (bisa ditambah)
const USERS = [
    { username: 'admin', password: 'admin123', name: 'Administrator' },
    { username: 'panitia', password: 'mlbb2026', name: 'Panitia MLBB' },
    { username: 'realme', password: 'realme123', name: 'realme ⚡' }
];

const SESSION_KEY = 'mlbb_admin_session';
const REMEMBER_KEY = 'mlbb_remember';

function checkAuth() {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
        try {
            const data = JSON.parse(session);
            if (Date.now() - data.timestamp > 30 * 60 * 1000) {
                logout();
                return false;
            }
            return data;
        } catch {
            logout();
            return false;
        }
    }
    return false;
}

function login(username, password, remember = false) {
    const user = USERS.find(u => u.username === username && u.password === password);
    if (user) {
        const sessionData = {
            username: user.username,
            name: user.name,
            timestamp: Date.now()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        if (remember) {
            localStorage.setItem(REMEMBER_KEY, username);
        } else {
            localStorage.removeItem(REMEMBER_KEY);
        }
        return true;
    }
    return false;
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    showLoginPage();
}

function showLoginPage() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginError').textContent = '';
}

function showMainApp(user) {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    document.getElementById('adminUserDisplay').innerHTML = `<i class="fas fa-user-circle"></i> ${user.name}`;
    
    initMember();
    loadPendaftaran();
    loadTim();
    loadTurnamen();
    loadPertandingan();
}

// ============================================================
//  📝 EVENT LOGIN
// ============================================================

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const remember = document.getElementById('rememberMe').checked;
    const errorEl = document.getElementById('loginError');
    
    if (!username || !password) {
        errorEl.textContent = '⚠️ Harap isi username dan password!';
        return;
    }
    
    if (login(username, password, remember)) {
        errorEl.textContent = '';
        const session = JSON.parse(localStorage.getItem(SESSION_KEY));
        showMainApp(session);
        showToast('success', '✅ Login Berhasil', `Selamat datang, ${session.name}!`);
    } else {
        errorEl.textContent = '❌ Username atau password salah!';
        document.getElementById('loginPassword').value = '';
        document.getElementById('loginPassword').focus();
    }
});

document.getElementById('loginPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        document.getElementById('loginForm').dispatchEvent(new Event('submit'));
    }
});

// ============================================================
//  🔄 CEK SESSION SAAT LOAD
// ============================================================

(function initApp() {
    const remembered = localStorage.getItem(REMEMBER_KEY);
    if (remembered) {
        document.getElementById('loginUsername').value = remembered;
        document.getElementById('rememberMe').checked = true;
    }
    
    const session = checkAuth();
    if (session) {
        showMainApp(session);
    } else {
        showLoginPage();
    }
})();

// ============================================================
//  ⏰ AUTO LOGOUT (IDLE TIMER)
// ============================================================

let idleTimer;
const IDLE_TIMEOUT = 30 * 60 * 1000;

function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
        if (checkAuth()) {
            showToast('warning', '⏰ Session Expired', 'Anda telah logout karena tidak aktif.');
            logout();
        }
    }, IDLE_TIMEOUT);
}

['click', 'mousemove', 'keydown', 'scroll', 'touchstart'].forEach(event => {
    document.addEventListener(event, resetIdleTimer);
});

// ============================================================
//  🎯 TOAST NOTIFICATION
// ============================================================

function showToast(type, title, message, duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon ${type}">${icons[type] || 'ℹ️'}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.closest('.toast').remove()">✕</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

// ============================================================
//  📱 KONFIGURASI
// ============================================================

const ADMIN_WA_NUMBER = '6285213682592';
const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzI042PhwMHf29l_g_Sc0eUNJRt7RiCy7egsOyc4Ay28MMGA8GInL1Ihjh7qZq-XddMMA/exec';
const API_KEY = 'MLBB_TURNAMEN_2026_SECURE_KEY_12345';
const WA_MESSAGE_TEMPLATE = 'Halo Admin, saya ingin mendaftar turnamen MLBB. Berikut data saya:';

// ============================================================
//  📋 DOM ELEMENTS
// ============================================================

const form = document.getElementById('registrationForm');
const alertBox = document.getElementById('alertBox');
const submitBtn = document.getElementById('submitBtn');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');

// ============================================================
//  📑 TAB NAVIGATION
// ============================================================

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        if (!checkAuth()) {
            showLoginPage();
            return;
        }
        
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        this.classList.add('active');
        const tabId = this.dataset.tab;
        document.getElementById(tabId).classList.add('active');

        if (tabId === 'tab-pendaftaran-data') loadPendaftaran();
        if (tabId === 'tab-tim') loadTim();
        if (tabId === 'tab-turnamen') loadTurnamen();
        if (tabId === 'tab-pertandingan') loadPertandingan();
    });
});

// ============================================================
//  🛠️ HELPER FUNCTIONS
// ============================================================

function showAlert(message, type = 'info') {
    alertBox.className = `alert alert-${type}`;
    alertBox.textContent = message;
    alertBox.style.display = 'block';
    clearTimeout(window.alertTimeout);
    window.alertTimeout = setTimeout(() => {
        alertBox.style.display = 'none';
    }, 8000);
}

function formatWaNumber(number) {
    let cleaned = number.replace(/\D/g, '');
    if (!cleaned.startsWith('62') && !cleaned.startsWith('0')) {
        cleaned = '62' + cleaned;
    }
    if (cleaned.startsWith('0')) {
        cleaned = '62' + cleaned.substring(1);
    }
    return cleaned;
}

function getStatusBadge(status) {
    const classes = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'canceled': 'status-canceled',
        'active': 'status-active',
        'eliminated': 'status-eliminated',
        'champion': 'status-champion',
        'upcoming': 'status-upcoming',
        'ongoing': 'status-ongoing',
        'completed': 'status-completed',
        'scheduled': 'status-scheduled'
    };
    return `<span class="status-badge ${classes[status] || 'status-pending'}">${status || 'pending'}</span>`;
}

function formatDate(dateString) {
    if (!dateString || dateString === '-') return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dateString;
    }
}

// ============================================================
//  📱 MODAL FUNCTIONS
// ============================================================

function openModal(html) {
    modalBody.innerHTML = html;
    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target === modal) {
        closeModal();
    }
};

// ============================================================
//  👥 MEMBER MANAGEMENT
// ============================================================

let memberCount = 1;
const MAX_MEMBERS = 6;

function addMember() {
    if (memberCount >= MAX_MEMBERS) {
        showAlert(`Maksimal ${MAX_MEMBERS} anggota tim!`, 'error');
        return;
    }
    
    memberCount++;
    const container = document.getElementById('memberContainer');
    
    const card = document.createElement('div');
    card.className = 'member-card';
    card.id = `member-${memberCount}`;
    
    card.innerHTML = `
        <div class="member-header">
            <span class="member-number"><i class="fas fa-user"></i> Anggota ${memberCount}</span>
            <span class="member-badge anggota">Anggota</span>
        </div>
        <div class="member-fields">
            <div class="member-field">
                <label>Nickname <span class="required">*</span></label>
                <input type="text" class="member-nickname" placeholder="Nickname MLBB" required>
            </div>
            <div class="member-field">
                <label>ID Game <span class="required">*</span></label>
                <input type="text" class="member-idgame" placeholder="ID Game MLBB" required>
            </div>
            <div class="member-field">
                <label>Role <span class="required">*</span></label>
                <select class="member-role" required>
                    <option value="Gold Lane">Gold Lane</option>
                    <option value="Mid Lane">Mid Lane</option>
                    <option value="EXP Lane">EXP Lane</option>
                    <option value="Roam">Roam</option>
                    <option value="Jungle">Jungle</option>
                    <option value="Flex">Flex</option>
                </select>
            </div>
        </div>
        <button type="button" class="btn-remove-member" onclick="removeMember(${memberCount})">🗑️ Hapus Anggota</button>
    `;
    
    container.appendChild(card);
    updateMemberCount();
}

function removeMember(id) {
    if (id === 1) {
        showAlert('Ketua tidak bisa dihapus!', 'error');
        return;
    }
    
    const card = document.getElementById(`member-${id}`);
    if (card) {
        card.remove();
        memberCount--;
        updateMemberCount();
        renumberMembers();
    }
}

function renumberMembers() {
    const cards = document.querySelectorAll('.member-card');
    cards.forEach((card, index) => {
        const number = index + 1;
        const header = card.querySelector('.member-number');
        if (header) {
            header.innerHTML = `<i class="fas fa-user"></i> Anggota ${number}`;
        }
        card.id = `member-${number}`;
        
        const badge = card.querySelector('.member-badge');
        if (badge) {
            if (number === 1) {
                badge.textContent = 'Ketua';
                badge.className = 'member-badge ketua';
            } else {
                badge.textContent = 'Anggota';
                badge.className = 'member-badge anggota';
            }
        }
        
        const removeBtn = card.querySelector('.btn-remove-member');
        if (removeBtn) {
            if (number === 1) {
                removeBtn.remove();
            } else {
                removeBtn.setAttribute('onclick', `removeMember(${number})`);
            }
        }
    });
    memberCount = cards.length;
    updateMemberCount();
}

function updateMemberCount() {
    document.getElementById('memberCountDisplay').textContent = memberCount;
    const addBtn = document.querySelector('.btn-add-member');
    if (memberCount >= MAX_MEMBERS) {
        addBtn.disabled = true;
        addBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Maksimal anggota tercapai';
    } else {
        addBtn.disabled = false;
        addBtn.innerHTML = '<i class="fas fa-plus"></i> Tambah Anggota';
    }
}

function initMember() {
    const container = document.getElementById('memberContainer');
    container.innerHTML = `
        <div class="member-card" id="member-1">
            <div class="member-header">
                <span class="member-number"><i class="fas fa-user"></i> Anggota 1</span>
                <span class="member-badge ketua">Ketua</span>
            </div>
            <div class="member-fields">
                <div class="member-field">
                    <label>Nickname <span class="required">*</span></label>
                    <input type="text" class="member-nickname" placeholder="Nickname MLBB" required>
                </div>
                <div class="member-field">
                    <label>ID Game <span class="required">*</span></label>
                    <input type="text" class="member-idgame" placeholder="ID Game MLBB" required>
                </div>
                <div class="member-field">
                    <label>Role <span class="required">*</span></label>
                    <select class="member-role" required>
                        <option value="Gold Lane">Gold Lane</option>
                        <option value="Mid Lane">Mid Lane</option>
                        <option value="EXP Lane">EXP Lane</option>
                        <option value="Roam">Roam</option>
                        <option value="Jungle">Jungle</option>
                        <option value="Flex">Flex</option>
                    </select>
                </div>
            </div>
        </div>
    `;
    memberCount = 1;
    updateMemberCount();
}

// ============================================================
//  🔗 GOOGLE SHEETS FUNCTIONS
// ============================================================

async function saveToGoogleSheets(data, sheetName) {
    try {
        const payload = { ...data, sheet: sheetName, api_key: API_KEY };
        await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return true;
    } catch (error) {
        console.error(`❌ Error saving to ${sheetName}:`, error);
        return false;
    }
}

async function deleteFromGoogleSheets(sheetName, rowIndex) {
    try {
        const payload = { action: 'delete', sheet: sheetName, row_index: rowIndex, api_key: API_KEY };
        await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        return true;
    } catch (error) {
        console.error('Error deleting from Google Sheets:', error);
        return false;
    }
}

async function loadFromGoogleSheets(sheetName) {
    try {
        const url = `${GOOGLE_SHEET_WEBHOOK_URL}?sheet=${sheetName}&api_key=${API_KEY}`;
        const response = await fetch(url);
        const result = await response.json();
        if (result.status === 'success') {
            return result.data.data || [];
        }
        return [];
    } catch (error) {
        console.error('Error loading from Google Sheets:', error);
        return [];
    }
}

async function syncDataFromGoogleSheets() {
    try {
        showAlert('🔄 Sinkronisasi data dari Google Sheets...', 'info');
        const sheets = ['Tb_tim', 'Tb_turnamen', 'Tb_pertandingan', 'Tb_pemain', 'Tb_log_wa', 'Tb_pendaftaran_wa'];
        let totalData = 0;
        for (const sheet of sheets) {
            const data = await loadFromGoogleSheets(sheet);
            if (data.length > 0) {
                localStorage.setItem(sheet, JSON.stringify(data));
                totalData += data.length;
            }
        }
        showAlert(`✅ Sinkronisasi berhasil! ${totalData} data di-load.`, 'success');
        loadPendaftaran();
        loadTim();
        loadTurnamen();
        loadPertandingan();
    } catch (error) {
        console.error('Error syncing data:', error);
        showAlert('❌ Gagal sinkronisasi: ' + error.message, 'error');
    }
}

// ============================================================
//  💾 LOCAL STORAGE FUNCTIONS
// ============================================================

function saveToLocalStorage(data, sheetName) {
    try {
        const key = sheetName;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const newData = { ...data, id: existing.length + 1 };
        existing.push(newData);
        localStorage.setItem(key, JSON.stringify(existing));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

function deleteFromLocalStorage(sheetName, index) {
    try {
        const data = JSON.parse(localStorage.getItem(sheetName) || '[]');
        data.splice(index, 1);
        localStorage.setItem(sheetName, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error deleting from localStorage:', error);
        return false;
    }
}

function getFromLocalStorage(sheetName) {
    try {
        return JSON.parse(localStorage.getItem(sheetName) || '[]');
    } catch {
        return [];
    }
}

// ============================================================
//  📱 FUNGSI BUKA WHATSAPP
// ============================================================

function openWhatsApp(phoneNumber, message) {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    const formattedNumber = cleanNumber.startsWith('62') ? cleanNumber : '62' + cleanNumber;
    const encodedMessage = encodeURIComponent(message);
    
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const isAndroid = navigator.userAgent.includes('Android');
    
    let waUrl;
    if (isAndroid) {
        waUrl = `intent://send?phone=${formattedNumber}&text=${encodedMessage}#Intent;scheme=smsto;package=com.whatsapp;action=android.intent.action.SENDTO;end`;
    } else if (isMobile) {
        waUrl = `https://api.whatsapp.com/send?phone=${formattedNumber}&text=${encodedMessage}`;
    } else {
        waUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
    }
    
    try {
        const newWindow = window.open(waUrl, '_blank');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
            window.location.href = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
        }
    } catch (e) {
        window.location.href = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
    }
    
    setTimeout(() => {
        if (!document.hidden) {
            window.location.href = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
        }
    }, 3000);
}

function testWhatsApp() {
    const testMessage = '🧪 Test koneksi WhatsApp dari sistem pendaftaran MLBB';
    openWhatsApp(ADMIN_WA_NUMBER, testMessage);
}

// ============================================================
//  📝 FORM SUBMIT - PENDAFTARAN
// ============================================================

form.addEventListener('submit', async function(e) {
    e.preventDefault();

    if (!checkAuth()) {
        showLoginPage();
        return;
    }

    const teamName = document.getElementById('teamName').value.trim();
    const leaderName = document.getElementById('leaderName').value.trim();
    const waNumber = document.getElementById('waNumber').value.trim();
    const mainRole = document.getElementById('mainRole').value;
    const rank = document.getElementById('rank').value;
    const heroMain = document.getElementById('heroMain').value.trim();
    const email = document.getElementById('email').value.trim();

    if (!teamName || !leaderName || !waNumber || !rank) {
        showAlert('⚠️ Harap lengkapi semua field yang wajib diisi!', 'error');
        return;
    }

    const waClean = waNumber.replace(/\D/g, '');
    if (waClean.length < 10) {
        showAlert('📱 Nomor WhatsApp tidak valid (minimal 10 digit)!', 'error');
        return;
    }

    const waFormatted = formatWaNumber(waClean);

    const members = [];
    let isValid = true;
    document.querySelectorAll('.member-card').forEach(card => {
        const nickname = card.querySelector('.member-nickname').value.trim();
        const idGame = card.querySelector('.member-idgame').value.trim();
        const role = card.querySelector('.member-role').value;
        
        if (!nickname || !idGame) {
            showAlert('⚠️ Semua anggota harus mengisi Nickname dan ID Game!', 'error');
            isValid = false;
            return;
        }
        
        members.push({ nickname, id_game: idGame, role });
    });

    if (!isValid || members.length === 0) return;

    const dataPendaftaran = {
        timestamp: new Date().toISOString(),
        team_name: teamName,
        leader_name: leaderName,
        wa_number: waFormatted,
        main_role: mainRole,
        rank: rank,
        hero_main: heroMain || '-',
        email: email || '-',
        status: 'pending'
    };

    const dataTim = {
        nama_tim: teamName,
        ketua_tim: leaderName,
        wa_ketua: waFormatted,
        total_anggota: members.length,
        tanggal_daftar: new Date().toISOString(),
        status: 'pending'
    };

    const dataLog = {
        wa_number: waFormatted,
        pesan: `Pendaftaran tim ${teamName} oleh ${leaderName} dengan ${members.length} anggota`,
        tanggal_kirim: new Date().toISOString(),
        status_kirim: 'sent'
    };

    submitBtn.innerHTML = '⏳ Menyimpan...';
    submitBtn.disabled = true;

    try {
        let saved = false;
        const useGoogleSheets = !GOOGLE_SHEET_WEBHOOK_URL.includes('YOUR_SCRIPT_ID');

        if (useGoogleSheets) {
            showAlert('📤 Menyimpan ke Google Sheets...', 'info');
            const results = await Promise.all([
                saveToGoogleSheets(dataPendaftaran, 'Tb_pendaftaran_wa'),
                saveToGoogleSheets(dataTim, 'Tb_tim'),
                ...members.map((m, i) => saveToGoogleSheets({
                    id_tim: 'auto',
                    nama_pemain: m.nickname,
                    in_game_name: m.id_game,
                    role: m.role,
                    rank: rank,
                    is_ketua: i === 0 ? 'yes' : 'no'
                }, 'Tb_pemain')),
                saveToGoogleSheets(dataLog, 'Tb_log_wa')
            ]);
            saved = results.every(r => r === true);
            if (saved) showAlert('✅ Data berhasil disimpan ke Google Sheets!', 'success');
            else throw new Error('Beberapa data gagal disimpan');
        } else {
            saveToLocalStorage(dataPendaftaran, 'Tb_pendaftaran_wa');
            saveToLocalStorage(dataTim, 'Tb_tim');
            const timData = getFromLocalStorage('Tb_tim');
            const timId = timData.length;
            members.forEach((m, index) => {
                saveToLocalStorage({
                    id_tim: timId,
                    nama_pemain: m.nickname,
                    in_game_name: m.id_game,
                    role: m.role,
                    rank: rank,
                    is_ketua: index === 0 ? 'yes' : 'no'
                }, 'Tb_pemain');
            });
            saveToLocalStorage(dataLog, 'Tb_log_wa');
            saved = true;
            showAlert('✅ Data berhasil disimpan ke LocalStorage!', 'success');
        }

        if (saved) {
            const memberList = members.map((m, i) => 
                `${i+1}. ${m.nickname} (${m.id_game}) - ${m.role}`
            ).join('\n');

            const waMessage = `${WA_MESSAGE_TEMPLATE}

*Nama Tim:* ${teamName}
*Ketua:* ${leaderName}
*No WA:* ${waFormatted}
*Role Utama:* ${mainRole}
*Rank:* ${rank}
*Hero:* ${heroMain || '-'}

*Anggota Tim (${members.length} orang):*
${memberList}

*📅 Tanggal Daftar:* ${new Date().toLocaleString('id-ID')}`;

            showAlert('📱 Membuka WhatsApp...', 'info');
            openWhatsApp(ADMIN_WA_NUMBER, waMessage);
            
            setTimeout(() => {
                form.reset();
                initMember();
                memberCount = 1;
                updateMemberCount();
                loadPendaftaran();
                loadTim();
            }, 2000);
        }
    } catch (err) {
        showAlert('❌ Gagal menyimpan: ' + err.message, 'error');
        console.error('Error:', err);
    } finally {
        submitBtn.innerHTML = '<i class="fas fa-clipboard-list"></i> Daftar Sekarang';
        submitBtn.disabled = false;
    }
});

// ============================================================
//  📋 LOAD PENDAFTARAN
// ============================================================

function loadPendaftaran() {
    const data = getFromLocalStorage('Tb_pendaftaran_wa');
    const tbody = document.getElementById('pendaftaranBody');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Belum ada data pendaftaran</td></tr>';
        return;
    }

    tbody.innerHTML = data.map((row, index) => `
        <tr>
            <td>${row.id || index + 1}</td>
            <td><strong>${row.team_name || '-'}</strong></td>
            <td>${row.leader_name || '-'}</td>
            <td>${row.wa_number || '-'}</td>
            <td>${row.rank || '-'}</td>
            <td>${getStatusBadge(row.status || 'pending')}</td>
            <td>${formatDate(row.timestamp)}</td>
            <td>
                <button class="btn-edit" onclick="editPendaftaran(${index})"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="deletePendaftaran(${index})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function searchPendaftaran() {
    const keyword = document.getElementById('searchPendaftaran').value.toLowerCase();
    document.querySelectorAll('#pendaftaranBody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(keyword) ? '' : 'none';
    });
}

function editPendaftaran(index) {
    const data = getFromLocalStorage('Tb_pendaftaran_wa');
    const row = data[index];
    openModal(`
        <h2>✏️ Edit Pendaftaran</h2>
        <div class="form-group">
            <label>Nama Tim</label>
            <input type="text" id="editPendaftaranTeam" value="${row.team_name || ''}">
        </div>
        <div class="form-group">
            <label>Ketua</label>
            <input type="text" id="editPendaftaranLeader" value="${row.leader_name || ''}">
        </div>
        <div class="form-group">
            <label>No WhatsApp</label>
            <input type="text" id="editPendaftaranWA" value="${row.wa_number || ''}">
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="editPendaftaranStatus">
                <option value="pending" ${row.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${row.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="canceled" ${row.status === 'canceled' ? 'selected' : ''}>Canceled</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveEditPendaftaran(${index})">💾 Simpan</button>
    `);
}

function saveEditPendaftaran(index) {
    const data = getFromLocalStorage('Tb_pendaftaran_wa');
    data[index].team_name = document.getElementById('editPendaftaranTeam').value.trim() || data[index].team_name;
    data[index].leader_name = document.getElementById('editPendaftaranLeader').value.trim() || data[index].leader_name;
    data[index].wa_number = document.getElementById('editPendaftaranWA').value.trim() || data[index].wa_number;
    data[index].status = document.getElementById('editPendaftaranStatus').value;
    localStorage.setItem('Tb_pendaftaran_wa', JSON.stringify(data));
    closeModal();
    loadPendaftaran();
    showAlert('✅ Pendaftaran berhasil diupdate!', 'success');
}

async function deletePendaftaran(index) {
    if (!confirm('Yakin ingin menghapus data pendaftaran ini?')) return;
    const useGoogleSheets = !GOOGLE_SHEET_WEBHOOK_URL.includes('YOUR_SCRIPT_ID');
    if (useGoogleSheets) {
        await deleteFromGoogleSheets('Tb_pendaftaran_wa', index + 1);
    } else {
        deleteFromLocalStorage('Tb_pendaftaran_wa', index);
    }
    showAlert('✅ Data berhasil dihapus!', 'success');
    loadPendaftaran();
    loadTim();
}

// ============================================================
//  👥 LOAD TIM
// ============================================================

function loadTim() {
    const data = getFromLocalStorage('Tb_tim');
    const tbody = document.getElementById('timBody');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Belum ada data tim</td></tr>';
        return;
    }

    tbody.innerHTML = data.map((row, index) => `
        <tr>
            <td>${row.id || index + 1}</td>
            <td><strong>${row.nama_tim || '-'}</strong></td>
            <td>${row.ketua_tim || '-'}</td>
            <td>${row.wa_ketua || '-'}</td>
            <td>${row.total_anggota || 0}</td>
            <td>${getStatusBadge(row.status || 'pending')}</td>
            <td>${formatDate(row.tanggal_daftar)}</td>
            <td>
                <button class="btn-edit" onclick="editTim(${index})"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="deleteTim(${index})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function searchTim() {
    const keyword = document.getElementById('searchTim').value.toLowerCase();
    document.querySelectorAll('#timBody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(keyword) ? '' : 'none';
    });
}

function editTim(index) {
    const data = getFromLocalStorage('Tb_tim');
    const row = data[index];
    openModal(`
        <h2>✏️ Edit Tim</h2>
        <div class="form-group">
            <label>Nama Tim</label>
            <input type="text" id="editTimName" value="${row.nama_tim || ''}">
        </div>
        <div class="form-group">
            <label>Ketua Tim</label>
            <input type="text" id="editTimLeader" value="${row.ketua_tim || ''}">
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="editTimStatus">
                <option value="pending" ${row.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${row.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="active" ${row.status === 'active' ? 'selected' : ''}>Active</option>
                <option value="eliminated" ${row.status === 'eliminated' ? 'selected' : ''}>Eliminated</option>
                <option value="champion" ${row.status === 'champion' ? 'selected' : ''}>Champion</option>
                <option value="canceled" ${row.status === 'canceled' ? 'selected' : ''}>Canceled</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveEditTim(${index})">💾 Simpan</button>
    `);
}

function saveEditTim(index) {
    const data = getFromLocalStorage('Tb_tim');
    data[index].nama_tim = document.getElementById('editTimName').value.trim() || data[index].nama_tim;
    data[index].ketua_tim = document.getElementById('editTimLeader').value.trim() || data[index].ketua_tim;
    data[index].status = document.getElementById('editTimStatus').value;
    localStorage.setItem('Tb_tim', JSON.stringify(data));
    closeModal();
    loadTim();
    showAlert('✅ Data tim berhasil diupdate!', 'success');
}

async function deleteTim(index) {
    if (!confirm('Yakin ingin menghapus tim ini?')) return;
    const useGoogleSheets = !GOOGLE_SHEET_WEBHOOK_URL.includes('YOUR_SCRIPT_ID');
    if (useGoogleSheets) {
        await deleteFromGoogleSheets('Tb_tim', index + 1);
    } else {
        deleteFromLocalStorage('Tb_tim', index);
    }
    showAlert('✅ Tim berhasil dihapus!', 'success');
    loadTim();
}

// ============================================================
//  🏆 LOAD TURNAMEN
// ============================================================

function loadTurnamen() {
    const data = getFromLocalStorage('Tb_turnamen');
    const tbody = document.getElementById('turnamenBody');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">Belum ada turnamen</td></tr>';
        return;
    }

    tbody.innerHTML = data.map((row, index) => `
        <tr>
            <td>${row.id || index + 1}</td>
            <td><strong>${row.nama_turnamen || '-'}</strong></td>
            <td>${formatDate(row.tanggal_mulai)}</td>
            <td>${formatDate(row.tanggal_selesai)}</td>
            <td>Rp ${(row.prize_pool || 0).toLocaleString()}</td>
            <td>${row.format || '-'}</td>
            <td>${row.jumlah_tim || 0}</td>
            <td>${getStatusBadge(row.status || 'upcoming')}</td>
            <td>
                <button class="btn-edit" onclick="editTurnamen(${index})"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="deleteTurnamen(${index})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function showAddTurnamen() {
    openModal(`
        <h2><i class="fas fa-trophy"></i> Tambah Turnamen</h2>
        <div class="form-group">
            <label>Nama Turnamen *</label>
            <input type="text" id="addTurnamenName" placeholder="Nama turnamen">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Tanggal Mulai</label>
                <input type="datetime-local" id="addTurnamenStart">
            </div>
            <div class="form-group">
                <label>Tanggal Selesai</label>
                <input type="datetime-local" id="addTurnamenEnd">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Prize Pool</label>
                <input type="number" id="addTurnamenPrize" placeholder="1000000">
            </div>
            <div class="form-group">
                <label>Jumlah Tim</label>
                <input type="number" id="addTurnamenTim" placeholder="8" min="2">
            </div>
        </div>
        <div class="form-group">
            <label>Format</label>
            <select id="addTurnamenFormat">
                <option value="Single Elimination">Single Elimination</option>
                <option value="Double Elimination">Double Elimination</option>
                <option value="Round Robin">Round Robin</option>
            </select>
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="addTurnamenStatus">
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveAddTurnamen()">💾 Simpan</button>
    `);
}

function saveAddTurnamen() {
    const nama = document.getElementById('addTurnamenName').value.trim();
    if (!nama) {
        showAlert('Nama turnamen wajib diisi!', 'error');
        return;
    }

    const data = getFromLocalStorage('Tb_turnamen');
    data.push({
        id: data.length + 1,
        nama_turnamen: nama,
        tanggal_mulai: document.getElementById('addTurnamenStart').value || '-',
        tanggal_selesai: document.getElementById('addTurnamenEnd').value || '-',
        prize_pool: parseInt(document.getElementById('addTurnamenPrize').value) || 0,
        jumlah_tim: parseInt(document.getElementById('addTurnamenTim').value) || 0,
        format: document.getElementById('addTurnamenFormat').value,
        status: document.getElementById('addTurnamenStatus').value
    });
    localStorage.setItem('Tb_turnamen', JSON.stringify(data));
    closeModal();
    loadTurnamen();
    showAlert('✅ Turnamen berhasil ditambahkan!', 'success');
}

function editTurnamen(index) {
    const data = getFromLocalStorage('Tb_turnamen');
    const row = data[index];
    openModal(`
        <h2>✏️ Edit Turnamen</h2>
        <div class="form-group">
            <label>Nama Turnamen</label>
            <input type="text" id="editTurnamenName" value="${row.nama_turnamen || ''}">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Tanggal Mulai</label>
                <input type="datetime-local" id="editTurnamenStart" value="${row.tanggal_mulai || ''}">
            </div>
            <div class="form-group">
                <label>Tanggal Selesai</label>
                <input type="datetime-local" id="editTurnamenEnd" value="${row.tanggal_selesai || ''}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Prize Pool</label>
                <input type="number" id="editTurnamenPrize" value="${row.prize_pool || 0}">
            </div>
            <div class="form-group">
                <label>Jumlah Tim</label>
                <input type="number" id="editTurnamenTim" value="${row.jumlah_tim || 0}">
            </div>
        </div>
        <div class="form-group">
            <label>Format</label>
            <select id="editTurnamenFormat">
                <option value="Single Elimination" ${row.format === 'Single Elimination' ? 'selected' : ''}>Single Elimination</option>
                <option value="Double Elimination" ${row.format === 'Double Elimination' ? 'selected' : ''}>Double Elimination</option>
                <option value="Round Robin" ${row.format === 'Round Robin' ? 'selected' : ''}>Round Robin</option>
            </select>
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="editTurnamenStatus">
                <option value="upcoming" ${row.status === 'upcoming' ? 'selected' : ''}>Upcoming</option>
                <option value="ongoing" ${row.status === 'ongoing' ? 'selected' : ''}>Ongoing</option>
                <option value="completed" ${row.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveEditTurnamen(${index})">💾 Simpan</button>
    `);
}

function saveEditTurnamen(index) {
    const data = getFromLocalStorage('Tb_turnamen');
    data[index].nama_turnamen = document.getElementById('editTurnamenName').value.trim() || data[index].nama_turnamen;
    data[index].tanggal_mulai = document.getElementById('editTurnamenStart').value || '-';
    data[index].tanggal_selesai = document.getElementById('editTurnamenEnd').value || '-';
    data[index].prize_pool = parseInt(document.getElementById('editTurnamenPrize').value) || 0;
    data[index].jumlah_tim = parseInt(document.getElementById('editTurnamenTim').value) || 0;
    data[index].format = document.getElementById('editTurnamenFormat').value;
    data[index].status = document.getElementById('editTurnamenStatus').value;
    localStorage.setItem('Tb_turnamen', JSON.stringify(data));
    closeModal();
    loadTurnamen();
    showAlert('✅ Turnamen berhasil diupdate!', 'success');
}

async function deleteTurnamen(index) {
    if (!confirm('Yakin ingin menghapus turnamen ini?')) return;
    const useGoogleSheets = !GOOGLE_SHEET_WEBHOOK_URL.includes('YOUR_SCRIPT_ID');
    if (useGoogleSheets) {
        await deleteFromGoogleSheets('Tb_turnamen', index + 1);
    } else {
        deleteFromLocalStorage('Tb_turnamen', index);
    }
    showAlert('✅ Turnamen berhasil dihapus!', 'success');
    loadTurnamen();
}

// ============================================================
//  ⚔️ LOAD PERTANDINGAN
// ============================================================

function loadPertandingan() {
    const data = getFromLocalStorage('Tb_pertandingan');
    const tbody = document.getElementById('pertandinganBody');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">Belum ada pertandingan</td></tr>';
        return;
    }

    const turnamen = getFromLocalStorage('Tb_turnamen');
    const tim = getFromLocalStorage('Tb_tim');

    tbody.innerHTML = data.map((row, index) => {
        const turnamenName = turnamen.find(t => t.id == row.id_turnamen)?.nama_turnamen || '-';
        const timAName = tim.find(t => t.id == row.tim_a)?.nama_tim || row.tim_a || '-';
        const timBName = tim.find(t => t.id == row.tim_b)?.nama_tim || row.tim_b || '-';
        const pemenangName = tim.find(t => t.id == row.pemenang)?.nama_tim || row.pemenang || '-';
        
        return `
        <tr>
            <td>${row.id || index + 1}</td>
            <td>${turnamenName}</td>
            <td>${timAName}</td>
            <td>${timBName}</td>
            <td>${row.skor_a || 0} - ${row.skor_b || 0}</td>
            <td>${pemenangName}</td>
            <td>${formatDate(row.tanggal)}</td>
            <td>${row.ronde || '-'}</td>
            <td>${getStatusBadge(row.status || 'scheduled')}</td>
            <td>
                <button class="btn-edit" onclick="editPertandingan(${index})"><i class="fas fa-edit"></i></button>
                <button class="btn-delete" onclick="deletePertandingan(${index})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `}).join('');
}

function showAddPertandingan() {
    const tim = getFromLocalStorage('Tb_tim');
    const turnamen = getFromLocalStorage('Tb_turnamen');

    const timOptions = tim.map(t => `<option value="${t.id}">${t.nama_tim}</option>`).join('');
    const turnamenOptions = turnamen.map(t => `<option value="${t.id}">${t.nama_turnamen}</option>`).join('');

    openModal(`
        <h2><i class="fas fa-fist-raised"></i> Tambah Pertandingan</h2>
        <div class="form-group">
            <label>Turnamen *</label>
            <select id="addPertandinganTurnamen">
                <option value="">Pilih Turnamen</option>
                ${turnamenOptions}
            </select>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Tim A *</label>
                <select id="addPertandinganTimA">
                    <option value="">Pilih Tim</option>
                    ${timOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Tim B *</label>
                <select id="addPertandinganTimB">
                    <option value="">Pilih Tim</option>
                    ${timOptions}
                </select>
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Skor A</label>
                <input type="number" id="addPertandinganSkorA" value="0" min="0">
            </div>
            <div class="form-group">
                <label>Skor B</label>
                <input type="number" id="addPertandinganSkorB" value="0" min="0">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Pemenang</label>
                <select id="addPertandinganPemenang">
                    <option value="">Belum ada</option>
                    ${timOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Ronde</label>
                <select id="addPertandinganRonde">
                    <option value="Final">Final</option>
                    <option value="Semi Final">Semi Final</option>
                    <option value="Quarter Final">Quarter Final</option>
                    <option value="Group Stage">Group Stage</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>Tanggal</label>
            <input type="datetime-local" id="addPertandinganTanggal">
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="addPertandinganStatus">
                <option value="scheduled">Scheduled</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveAddPertandingan()">💾 Simpan</button>
    `);
}

function saveAddPertandingan() {
    const idTurnamen = document.getElementById('addPertandinganTurnamen').value;
    const timA = document.getElementById('addPertandinganTimA').value;
    const timB = document.getElementById('addPertandinganTimB').value;

    if (!idTurnamen || !timA || !timB) {
        showAlert('Turnamen, Tim A, dan Tim B wajib diisi!', 'error');
        return;
    }

    if (timA === timB) {
        showAlert('Tim A dan Tim B tidak boleh sama!', 'error');
        return;
    }

    const data = getFromLocalStorage('Tb_pertandingan');
    data.push({
        id: data.length + 1,
        id_turnamen: parseInt(idTurnamen),
        tim_a: parseInt(timA),
        tim_b: parseInt(timB),
        skor_a: parseInt(document.getElementById('addPertandinganSkorA').value) || 0,
        skor_b: parseInt(document.getElementById('addPertandinganSkorB').value) || 0,
        pemenang: document.getElementById('addPertandinganPemenang').value || null,
        ronde: document.getElementById('addPertandinganRonde').value,
        tanggal: document.getElementById('addPertandinganTanggal').value || '-',
        status: document.getElementById('addPertandinganStatus').value
    });
    localStorage.setItem('Tb_pertandingan', JSON.stringify(data));
    closeModal();
    loadPertandingan();
    showAlert('✅ Pertandingan berhasil ditambahkan!', 'success');
}

function editPertandingan(index) {
    const data = getFromLocalStorage('Tb_pertandingan');
    const row = data[index];
    const tim = getFromLocalStorage('Tb_tim');
    const turnamen = getFromLocalStorage('Tb_turnamen');

    const timOptions = tim.map(t => `<option value="${t.id}" ${t.id == row.tim_a ? 'selected' : ''}>${t.nama_tim}</option>`).join('');
    const turnamenOptions = turnamen.map(t => `<option value="${t.id}" ${t.id == row.id_turnamen ? 'selected' : ''}>${t.nama_turnamen}</option>`).join('');

    openModal(`
        <h2>✏️ Edit Pertandingan</h2>
        <div class="form-group">
            <label>Turnamen</label>
            <select id="editPertandinganTurnamen">
                ${turnamenOptions}
            </select>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Tim A</label>
                <select id="editPertandinganTimA">
                    ${timOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Tim B</label>
                <select id="editPertandinganTimB">
                    ${timOptions}
                </select>
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Skor A</label>
                <input type="number" id="editPertandinganSkorA" value="${row.skor_a || 0}">
            </div>
            <div class="form-group">
                <label>Skor B</label>
                <input type="number" id="editPertandinganSkorB" value="${row.skor_b || 0}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Pemenang</label>
                <select id="editPertandinganPemenang">
                    <option value="">Belum ada</option>
                    ${timOptions}
                </select>
            </div>
            <div class="form-group">
                <label>Ronde</label>
                <select id="editPertandinganRonde">
                    <option value="Final" ${row.ronde === 'Final' ? 'selected' : ''}>Final</option>
                    <option value="Semi Final" ${row.ronde === 'Semi Final' ? 'selected' : ''}>Semi Final</option>
                    <option value="Quarter Final" ${row.ronde === 'Quarter Final' ? 'selected' : ''}>Quarter Final</option>
                    <option value="Group Stage" ${row.ronde === 'Group Stage' ? 'selected' : ''}>Group Stage</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>Tanggal</label>
            <input type="datetime-local" id="editPertandinganTanggal" value="${row.tanggal || ''}">
        </div>
        <div class="form-group">
            <label>Status</label>
            <select id="editPertandinganStatus">
                <option value="scheduled" ${row.status === 'scheduled' ? 'selected' : ''}>Scheduled</option>
                <option value="ongoing" ${row.status === 'ongoing' ? 'selected' : ''}>Ongoing</option>
                <option value="completed" ${row.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
        </div>
        <button class="btn-submit" onclick="saveEditPertandingan(${index})">💾 Simpan</button>
    `);
}

function saveEditPertandingan(index) {
    const data = getFromLocalStorage('Tb_pertandingan');
    data[index].id_turnamen = parseInt(document.getElementById('editPertandinganTurnamen').value);
    data[index].tim_a = parseInt(document.getElementById('editPertandinganTimA').value);
    data[index].tim_b = parseInt(document.getElementById('editPertandinganTimB').value);
    data[index].skor_a = parseInt(document.getElementById('editPertandinganSkorA').value) || 0;
    data[index].skor_b = parseInt(document.getElementById('editPertandinganSkorB').value) || 0;
    data[index].pemenang = document.getElementById('editPertandinganPemenang').value || null;
    data[index].ronde = document.getElementById('editPertandinganRonde').value;
    data[index].tanggal = document.getElementById('editPertandinganTanggal').value || '-';
    data[index].status = document.getElementById('editPertandinganStatus').value;
    localStorage.setItem('Tb_pertandingan', JSON.stringify(data));
    closeModal();
    loadPertandingan();
    showAlert('✅ Pertandingan berhasil diupdate!', 'success');
}

async function deletePertandingan(index) {
    if (!confirm('Yakin ingin menghapus pertandingan ini?')) return;
    const useGoogleSheets = !GOOGLE_SHEET_WEBHOOK_URL.includes('YOUR_SCRIPT_ID');
    if (useGoogleSheets) {
        await deleteFromGoogleSheets('Tb_pertandingan', index + 1);
    } else {
        deleteFromLocalStorage('Tb_pertandingan', index);
    }
    showAlert('✅ Pertandingan berhasil dihapus!', 'success');
    loadPertandingan();
}

// ============================================================
//  ✅ VALIDASI REALTIME
// ============================================================

document.getElementById('waNumber').addEventListener('input', function() {
    this.value = this.value.replace(/[^0-9]/g, '');
});

// ============================================================
//  🚀 INIT
// ============================================================

// Load data default jika belum ada
if (getFromLocalStorage('Tb_turnamen').length === 0) {
    localStorage.setItem('Tb_turnamen', JSON.stringify([{
        id: 1,
        nama_turnamen: 'MLBB Championship 2026',
        tanggal_mulai: '2026-07-01T00:00',
        tanggal_selesai: '2026-07-30T23:59',
        prize_pool: 8540000,
        jumlah_tim: 8,
        format: 'Double Elimination',
        status: 'upcoming'
    }]));
}

if (getFromLocalStorage('Tb_tim').length === 0) {
    localStorage.setItem('Tb_tim', JSON.stringify([{
        id: 1,
        nama_tim: 'Team Alpha',
        ketua_tim: 'Andi Pratama',
        wa_ketua: '6281234567890',
        total_anggota: 5,
        tanggal_daftar: new Date().toISOString(),
        status: 'confirmed'
    }]));
}

console.log('📊 6 Sheet System Loaded!');
console.log('📋 Data tersimpan di localStorage:');
console.log('  - Tb_pendaftaran_wa:', getFromLocalStorage('Tb_pendaftaran_wa').length);
console.log('  - Tb_tim:', getFromLocalStorage('Tb_tim').length);
console.log('  - Tb_pemain:', getFromLocalStorage('Tb_pemain').length);
console.log('  - Tb_turnamen:', getFromLocalStorage('Tb_turnamen').length);
console.log('  - Tb_pertandingan:', getFromLocalStorage('Tb_pertandingan').length);
console.log('  - Tb_log_wa:', getFromLocalStorage('Tb_log_wa').length);

console.log(`
📌 FITUR LENGKAP: 
✅ Login System dengan 3 user
✅ Auto-logout 30 menit idle
✅ Remember Me
✅ Pendaftaran langsung ke WA dan Google Sheets
✅ Bisa hapus data manual melalui web
✅ Tab Data Pendaftaran untuk melihat semua pendaftaran
✅ Tombol Test WhatsApp untuk cek koneksi
✅ Sync data dari Google Sheets
✅ Semua data terintegrasi dengan 6 Sheet
`);