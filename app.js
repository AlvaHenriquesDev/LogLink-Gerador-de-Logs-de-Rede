/* -------------------------------------------------------------
   LOGLINK JAVASCRIPT - LOGIC, PERSISTENCE & ACTIONS
------------------------------------------------------------- */

// State Management
let logs = [];

// DOM Elements
const logForm = document.getElementById('log-form');
const timestampInput = document.getElementById('timestamp');
const logsContainer = document.getElementById('logs-container');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statDisconnection = document.getElementById('stat-disconnection');
const statSlow = document.getElementById('stat-slow');
const statOther = document.getElementById('stat-other');

// Filters
const searchInput = document.getElementById('search-input');
const filterTabs = document.querySelectorAll('.filter-tab');
let currentFilter = 'all';
let searchQuery = '';

// Action Buttons
const btnMock = document.getElementById('btn-mock');
const btnExportCSV = document.getElementById('btn-export-csv');
const btnExportJSON = document.getElementById('btn-export-json');
const btnClear = document.getElementById('btn-clear');

// Modal Elements
const confirmationModal = document.getElementById('confirmation-modal');
const modalCloseX = document.getElementById('modal-close-x');
const modalCancel = document.getElementById('modal-cancel');
const modalConfirm = document.getElementById('modal-confirm');

// Toast Element
const toastNotification = document.getElementById('toast-notification');
const toastMessage = document.getElementById('toast-message');

// Quick Tags Suggestion
const btnTags = document.querySelectorAll('.btn-tag');

// Theme Elements & State
const btnThemeToggle = document.getElementById('theme-toggle');
const themeText = document.getElementById('theme-text');
let activeTheme = 'dark';

/* -------------------------------------------------------------
   INITIALIZATION
------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    // Load active theme
    loadTheme();

    // 1. Load logs from localStorage
    loadLogs();
    
    // 2. Set current date/time as default in the form input
    setCurrentDateTime();

    // 3. Render dashboard metrics and logs list
    updateStats();
    renderLogs();

    // 4. Setup event listeners
    setupEventListeners();
});

/* -------------------------------------------------------------
   EVENT LISTENERS SETUP
------------------------------------------------------------- */
function setupEventListeners() {
    // Form submission
    logForm.addEventListener('submit', handleFormSubmit);

    // Suggestions tags
    btnTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const textarea = document.getElementById('description');
            textarea.value = tag.getAttribute('data-text');
            textarea.focus();
            showToast('Sugestão aplicada!');
        });
    });

    // Filtering inputs
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderLogs();
    });

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            renderLogs();
        });
    });

    // Theme toggle button
    btnThemeToggle.addEventListener('click', toggleTheme);

    // Export & Utility buttons
    btnMock.addEventListener('click', generateMockLogs);
    btnExportCSV.addEventListener('click', exportToCSV);
    btnExportJSON.addEventListener('click', exportToJSON);
    
    // Modal controls for Clear All logs
    btnClear.addEventListener('click', () => {
        if (logs.length === 0) {
            showToast('Não há logs para limpar!', 'warning');
            return;
        }
        openModal();
    });
    
    modalCloseX.addEventListener('click', closeModal);
    modalCancel.addEventListener('click', closeModal);
    modalConfirm.addEventListener('click', () => {
        clearAllLogs();
        closeModal();
    });

    // Close modal when clicking on background
    confirmationModal.addEventListener('click', (e) => {
        if (e.target === confirmationModal) {
            closeModal();
        }
    });
}

/* -------------------------------------------------------------
   DATE & TIME UTILITIES
------------------------------------------------------------- */
function setCurrentDateTime() {
    const now = new Date();
    // Offset local timezone
    const offset = now.getTimezoneOffset();
    const localNow = new Date(now.getTime() - (offset * 60 * 1000));
    // Formats into YYYY-MM-DDTHH:MM
    const formatted = localNow.toISOString().slice(0, 16);
    timestampInput.value = formatted;
}

function formatDate(isoString) {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} às ${hours}:${minutes}`;
}

/* -------------------------------------------------------------
   STATE & PERSISTENCE OPERATIONS
------------------------------------------------------------- */
function loadLogs() {
    try {
        const storedLogs = localStorage.getItem('connection_logs');
        if (storedLogs) {
            logs = JSON.parse(storedLogs);
        } else {
            logs = [];
        }
    } catch (e) {
        console.error('Erro ao ler do localStorage:', e);
        logs = [];
    }
}

function saveLogs() {
    try {
        localStorage.setItem('connection_logs', JSON.stringify(logs));
    } catch (e) {
        console.error('Erro ao salvar no localStorage:', e);
        showToast('Erro ao salvar os dados localmente!', 'error');
    }
}

/* -------------------------------------------------------------
   CORE LOGIC & RENDERING
------------------------------------------------------------- */
function handleFormSubmit(e) {
    e.preventDefault();

    const category = logForm.elements['category'].value;
    const timestamp = logForm.elements['timestamp'].value;
    const durationVal = logForm.elements['duration'].value;
    const description = logForm.elements['description'].value.trim();

    const duration = durationVal ? parseInt(durationVal, 10) : null;

    // Validation
    if (!category || !timestamp || !description) {
        showToast('Preencha todos os campos obrigatórios!', 'error');
        return;
    }

    addLog(category, timestamp, duration, description);

    // Reset Form Fields (keep current datetime as default)
    logForm.elements['description'].value = '';
    logForm.elements['duration'].value = '';
    setCurrentDateTime();
}

function addLog(category, timestamp, duration, description) {
    const newLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        category,
        timestamp,
        duration,
        description,
        createdAt: new Date().toISOString()
    };

    logs.push(newLog);
    saveLogs();
    updateStats();
    renderLogs();
    showToast('Log registrado com sucesso!');
}

function deleteLog(id) {
    logs = logs.filter(log => log.id !== id);
    saveLogs();
    updateStats();
    renderLogs();
    showToast('Log removido.');
}

function clearAllLogs() {
    logs = [];
    saveLogs();
    updateStats();
    renderLogs();
    showToast('Todos os logs foram apagados.');
}

/* -------------------------------------------------------------
   STATS & METRICS UPDATES
------------------------------------------------------------- */
function updateStats() {
    const counts = {
        total: logs.length,
        disconnection: 0,
        slow: 0,
        other: 0
    };

    logs.forEach(log => {
        if (log.category === 'Desconexão') counts.disconnection++;
        else if (log.category === 'Conexão Lenta') counts.slow++;
        else if (log.category === 'Outros') counts.other++;
    });

    // Update display with soft entry animation support
    animateNumberUpdate(statTotal, counts.total);
    animateNumberUpdate(statDisconnection, counts.disconnection);
    animateNumberUpdate(statSlow, counts.slow);
    animateNumberUpdate(statOther, counts.other);
}

function animateNumberUpdate(element, targetValue) {
    // Direct update with fallbacks for simple visual
    const currentValue = parseInt(element.textContent, 10) || 0;
    if (currentValue === targetValue) return;

    element.textContent = targetValue;
}

/* -------------------------------------------------------------
   RENDERING LIST
------------------------------------------------------------- */
function renderLogs() {
    // 1. Filter logs
    const filteredLogs = logs.filter(log => {
        const matchesCategory = currentFilter === 'all' || log.category === currentFilter;
        const matchesSearch = log.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    // 2. Sort logs: Newest incident first
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // 3. Clear container
    logsContainer.innerHTML = '';

    // 4. Render matching list
    if (filteredLogs.length === 0) {
        let msg = 'Nenhum log registrado.';
        if (searchQuery || currentFilter !== 'all') {
            msg = 'Nenhum log corresponde aos filtros aplicados.';
        }
        
        logsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
                <h3>Sem resultados</h3>
                <p>${msg}</p>
            </div>
        `;
        return;
    }

    filteredLogs.forEach(log => {
        const logItem = document.createElement('div');
        const categoryClass = log.category.toLowerCase().replace(' ', '-').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        logItem.className = `log-item category-${categoryClass}`;
        
        // Icon matching
        let iconSvg = '';
        if (log.category === 'Desconexão') {
            iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`;
        } else if (log.category === 'Conexão Lenta') {
            iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
        } else {
            iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12" y1="8" y2="8"/></svg>`;
        }

        // Render card
        logItem.innerHTML = `
            <div class="log-item-header">
                <span class="log-badge">
                    ${iconSvg} ${log.category}
                </span>
                <div class="log-meta">
                    <span class="log-meta-item" title="Data da Ocorrência">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                        ${formatDate(log.timestamp)}
                    </span>
                    ${log.duration ? `
                        <span class="log-meta-item" title="Duração do incidente">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            ${log.duration} min
                        </span>
                    ` : ''}
                </div>
            </div>
            <div class="log-description">${escapeHTML(log.description)}</div>
            <div class="log-actions">
                <button class="btn-delete" data-id="${log.id}" title="Excluir este log">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    Excluir
                </button>
            </div>
        `;

        // Register Delete event listener
        logItem.querySelector('.btn-delete').addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            deleteLog(id);
        });

        logsContainer.appendChild(logItem);
    });
}

/* -------------------------------------------------------------
   MOCK GENERATOR
------------------------------------------------------------- */
function generateMockLogs() {
    const sampleTemplates = [
        {
            category: 'Desconexão',
            hoursOffset: 2, // 2 hours ago
            duration: 45,
            description: 'Queda total do link de internet de fibra óptica principal da operadora local. Afetou toda a rede interna e conexões Wi-Fi do escritório principal. Roteador de borda não obteve IP WAN (cabo rompido na via pública).'
        },
        {
            category: 'Conexão Lenta',
            hoursOffset: 6,
            duration: 120,
            description: 'Altíssima latência média (acima de 350ms) com servidores DNS e perda constante de pacotes (de 10% a 15%) durante horário de pico de dados. Acesso a ferramentas em nuvem extremamente lento.'
        },
        {
            category: 'Outros',
            hoursOffset: 12,
            duration: null,
            description: 'Manutenção programada pela equipe de TI: Atualização de firmware executada no switch gerenciável core do data center. Instabilidade prevista de 5 minutos, mas concluída sem incidentes maiores.'
        },
        {
            category: 'Desconexão',
            hoursOffset: 24,
            duration: 15,
            description: 'Queda na conexão Wi-Fi corporativa nos andares 2 e 3. Problema isolado no ponto de acesso (AP-04) que travou devido a sobrecarga de conexões móveis durante evento de integração.'
        },
        {
            category: 'Conexão Lenta',
            hoursOffset: 36,
            duration: 60,
            description: 'Redução drástica na taxa de upload do link de backup em rádio (velocidade aferida de apenas 1.5 Mbps, contratado de 50 Mbps). Congestionamento de tráfego de monitoramento de câmeras de segurança.'
        }
    ];

    const now = new Date();

    sampleTemplates.forEach(template => {
        // Compute realistic date based on offset
        const incidentTime = new Date(now.getTime() - (template.hoursOffset * 60 * 60 * 1000));
        const offset = incidentTime.getTimezoneOffset();
        const localIncidentTime = new Date(incidentTime.getTime() - (offset * 60 * 1000));
        const formattedTimestamp = localIncidentTime.toISOString().slice(0, 16);

        const newLog = {
            id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            category: template.category,
            timestamp: formattedTimestamp,
            duration: template.duration,
            description: template.description,
            createdAt: new Date().toISOString()
        };
        logs.push(newLog);
    });

    saveLogs();
    updateStats();
    renderLogs();
    showToast('5 logs de exemplo criados com sucesso!');
}

/* -------------------------------------------------------------
   IMPORT / EXPORT EXPORTS
------------------------------------------------------------- */
function exportToCSV() {
    if (logs.length === 0) {
        showToast('Não há logs para exportar!', 'warning');
        return;
    }

    // Header line
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += '"ID","Categoria","Data/Hora Ocorrencia","Duracao (min)","Descricao"\n';

    logs.forEach(log => {
        const id = log.id;
        const cat = log.category;
        const time = formatDate(log.timestamp).replace('às', '-');
        const dur = log.duration ? log.duration : '';
        // Escape double quotes inside description
        const desc = log.description.replace(/"/g, '""');

        csvContent += `"${id}","${cat}","${time}","${dur}","${desc}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `logs_conexao_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('CSV exportado com sucesso!');
}

function exportToJSON() {
    if (logs.length === 0) {
        showToast('Não há logs para exportar!', 'warning');
        return;
    }

    const jsonString = JSON.stringify(logs, null, 4);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `logs_conexao_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('JSON exportado com sucesso!');
}

/* -------------------------------------------------------------
   MODAL DIALOG CONTROLLER
------------------------------------------------------------- */
function openModal() {
    confirmationModal.classList.add('open');
}

function closeModal() {
    confirmationModal.classList.remove('open');
}

/* -------------------------------------------------------------
   TOAST SYSTEM
------------------------------------------------------------- */
let toastTimeout;
function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);
    toastMessage.textContent = message;
    
    // Change style based on type
    if (type === 'error') {
        toastNotification.style.borderLeft = '4px solid var(--color-discon)';
    } else if (type === 'warning') {
        toastNotification.style.borderLeft = '4px solid var(--color-slow)';
    } else {
        toastNotification.style.borderLeft = '4px solid var(--color-total)';
    }

    toastNotification.classList.add('show');

    toastTimeout = setTimeout(() => {
        toastNotification.classList.remove('show');
    }, 3000);
}

/* -------------------------------------------------------------
   HTML ESCAPE HELPER
------------------------------------------------------------- */
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

/* -------------------------------------------------------------
   THEME TOGGLING UTILITIES
------------------------------------------------------------- */
function loadTheme() {
    activeTheme = localStorage.getItem('app_theme') || 'dark';
    applyTheme();
}

function applyTheme() {
    if (activeTheme === 'light') {
        document.body.classList.add('light-theme');
        themeText.textContent = 'Modo Dark';
    } else {
        document.body.classList.remove('light-theme');
        themeText.textContent = 'Modo Light';
    }
}

function toggleTheme() {
    activeTheme = activeTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('app_theme', activeTheme);
    applyTheme();
    showToast(`Tema ${activeTheme === 'light' ? 'claro' : 'escuro'} ativado!`);
}
