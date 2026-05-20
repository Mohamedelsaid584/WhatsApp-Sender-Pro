// ===================================
// Global Variables
// ===================================
let contacts = [];
let filteredContacts = [];
let currentPage = 1;
const contactsPerPage = 10;
let selectedContacts = new Set();
let messageTemplates = [];

// ===================================
// Initialization
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadTemplates();
    setupEventListeners();
    animateCounters();
});

function initializeApp() {
    console.log('🚀 تطبيق واتساب ماسنجر بروفشنال جاهز!');
    updateStats();
}

// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // File upload
    const fileInput = document.getElementById('fileInput');
    const uploadZone = document.getElementById('uploadZone');
    
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect();
        }
    });
    
    // Message textarea character count
    const messageText = document.getElementById('messageText');
    messageText.addEventListener('input', updateCharCount);
    
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterContacts);
    }
}

// ===================================
// File Upload Handler
// ===================================
async function handleFileSelect() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('الرجاء اختيار ملف', 'warning');
        return;
    }
    
    // Validate file type
    const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv'
    ];
    
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
        showToast('الملف يجب أن يكون Excel أو CSV', 'error');
        return;
    }
    
    // Show progress
    showProgress();
    
    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        hideProgress();
        
        if (result.success) {
            contacts = result.data.contacts;
            filteredContacts = [...contacts];
            
            showToast(`تم رفع ${result.data.total} جهة اتصال بنجاح! ✅`, 'success');
            
            if (result.data.errorCount > 0) {
                showToast(`تحذير: ${result.data.errorCount} رقم غير صالح`, 'warning');
                console.warn('أرقام غير صالحة:', result.data.errors);
            }
            
            displayContacts();
            document.getElementById('contactsSection').style.display = 'block';
            
            // Scroll to contacts section
            document.getElementById('contactsSection').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
            
            updateStats();
        } else {
            showToast(result.message || 'حدث خطأ في رفع الملف', 'error');
        }
        
    } catch (error) {
        hideProgress();
        console.error('Upload error:', error);
        showToast('حدث خطأ في الاتصال بالخادم', 'error');
    }
}

// ===================================
// Display Contacts Table
// ===================================
function displayContacts() {
    const tbody = document.getElementById('contactsTableBody');
    const badge = document.getElementById('contactsBadge');
    
    if (!tbody) return;
    
    // Update badge
    badge.textContent = filteredContacts.length;
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * contactsPerPage;
    const endIndex = startIndex + contactsPerPage;
    const pageContacts = filteredContacts.slice(startIndex, endIndex);
    
    // Clear table
    tbody.innerHTML = '';
    
    // Add rows
    pageContacts.forEach((contact, index) => {
        const globalIndex = startIndex + index;
        const row = document.createElement('tr');
        row.setAttribute('data-index', globalIndex);
        
        const isSelected = selectedContacts.has(globalIndex);
        if (isSelected) {
            row.classList.add('selected');
        }
        
        row.innerHTML = `
            <td>
                <input 
                    type="checkbox" 
                    class="contact-checkbox"
                    ${isSelected ? 'checked' : ''}
                    onchange="toggleContact(${globalIndex})"
                >
            </td>
            <td>${contact.id}</td>
            <td>${escapeHtml(contact.name)}</td>
            <td dir="ltr" style="text-align: right;">${escapeHtml(contact.phone)}</td>
            <td>
                <span class="status-badge status-${contact.status}">
                    ${getStatusText(contact.status)}
                </span>
            </td>
            <td>
                <button 
                    class="btn btn-sm btn-success" 
                    onclick="sendToWhatsApp(${globalIndex})"
                    title="إرسال إلى واتساب"
                >
                    <i class="fab fa-whatsapp"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Update pagination
    updatePagination();
    updateSelectedCount();
}

// ===================================
// Pagination
// ===================================
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredContacts.length / contactsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    html += `
        <button 
            onclick="changePage(${currentPage - 1})" 
            ${currentPage === 1 ? 'disabled' : ''}
        >
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (
            i === 1 || 
            i === totalPages || 
            (i >= currentPage - 2 && i <= currentPage + 2)
        ) {
            html += `
                <button 
                    onclick="changePage(${i})"
                    class="${i === currentPage ? 'active' : ''}"
                >
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<button disabled>...</button>';
        }
    }
    
    // Next button
    html += `
        <button 
            onclick="changePage(${currentPage + 1})" 
            ${currentPage === totalPages ? 'disabled' : ''}
        >
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    pagination.innerHTML = html;
}

function changePage(page) {
    const totalPages = Math.ceil(filteredContacts.length / contactsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    displayContacts();
    
    // Scroll to top of table
    document.getElementById('contactsSection').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
}

// ===================================
// Contact Selection
// ===================================
function toggleContact(index) {
    if (selectedContacts.has(index)) {
        selectedContacts.delete(index);
    } else {
        selectedContacts.add(index);
    }
    updateSelectedCount();
    displayContacts();
}

function toggleSelectAll() {
    const checkbox = document.getElementById('selectAllCheckbox');
    const startIndex = (currentPage - 1) * contactsPerPage;
    const endIndex = startIndex + contactsPerPage;
    
    if (checkbox.checked) {
        for (let i = startIndex; i < Math.min(endIndex, filteredContacts.length); i++) {
            selectedContacts.add(i);
        }
    } else {
        for (let i = startIndex; i < Math.min(endIndex, filteredContacts.length); i++) {
            selectedContacts.delete(i);
        }
    }
    
    updateSelectedCount();
    displayContacts();
}

function selectAll() {
    filteredContacts.forEach((_, index) => {
        selectedContacts.add(index);
    });
    updateSelectedCount();
    displayContacts();
    showToast('تم تحديد جميع جهات الاتصال', 'success');
}

function deselectAll() {
    selectedContacts.clear();
    updateSelectedCount();
    displayContacts();
    showToast('تم إلغاء التحديد', 'info');
}

function selectRange() {
    const from = parseInt(document.getElementById('rangeFrom').value);
    const to = parseInt(document.getElementById('rangeTo').value);
    
    if (isNaN(from) || isNaN(to)) {
        showToast('الرجاء إدخال أرقام صحيحة', 'warning');
        return;
    }
    
    if (from < 1 || to > filteredContacts.length || from > to) {
        showToast(`الرجاء إدخال نطاق صحيح (1 - ${filteredContacts.length})`, 'warning');
        return;
    }
    
    selectedContacts.clear();
    for (let i = from - 1; i < to; i++) {
        selectedContacts.add(i);
    }
    
    updateSelectedCount();
    displayContacts();
    showToast(`تم تحديد ${to - from + 1} جهة اتصال`, 'success');
}

function updateSelectedCount() {
    const countEl = document.getElementById('selectedCount');
    if (countEl) {
        countEl.textContent = selectedContacts.size;
    }
}

// ===================================
// Filter Contacts
// ===================================
function filterContacts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredContacts = [...contacts];
    } else {
        filteredContacts = contacts.filter(contact => 
            contact.name.toLowerCase().includes(searchTerm) ||
            contact.phone.includes(searchTerm)
        );
    }
    
    currentPage = 1;
    displayContacts();
}

// ===================================
// Send Messages
// ===================================
function sendToWhatsApp(index) {
    const contact = filteredContacts[index];
    const message = document.getElementById('messageText').value;
    
    if (!message.trim()) {
        showToast('الرجاء كتابة رسالة أولاً', 'warning');
        return;
    }
    
    const personalizedMessage = personalizeMessage(message, contact);
    const cleanPhone = contact.phone.replace(/[^0-9+]/g, '');
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(personalizedMessage)}`;
    
    // Mark as sent
    contact.status = 'sent';
    displayContacts();
    
    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
    
    showToast(`تم فتح واتساب لـ ${contact.name}`, 'success');
    updateStats();
}

async function sendBulkMessages() {
    if (selectedContacts.size === 0) {
        showToast('الرجاء تحديد جهات اتصال أولاً', 'warning');
        return;
    }
    
    const message = document.getElementById('messageText').value;
    
    if (!message.trim()) {
        showToast('الرجاء كتابة رسالة أولاً', 'warning');
        return;
    }
    
    const confirmed = confirm(
        `هل تريد إرسال الرسالة إلى ${selectedContacts.size} جهة اتصال؟\n\n` +
        `⚠️ ملاحظة: سيتم فتح نافذة واتساب لكل جهة اتصال مع تأخير 3 ثوان بين كل رسالة لتجنب الحظر.`
    );
    
    if (!confirmed) return;
    
    showLoading();
    
    const selectedArray = Array.from(selectedContacts).sort((a, b) => a - b);
    let successCount = 0;
    
    for (let i = 0; i < selectedArray.length; i++) {
        const index = selectedArray[i];
        const contact = filteredContacts[index];
        
        const personalizedMessage = personalizeMessage(message, contact);
        const cleanPhone = contact.phone.replace(/[^0-9+]/g, '');
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(personalizedMessage)}`;
        
        // Open WhatsApp in new tab
        window.open(whatsappUrl, '_blank');
        
        // Mark as sent
        contact.status = 'sent';
        successCount++;
        
        // Update progress
        const progress = Math.round(((i + 1) / selectedArray.length) * 100);
        updateLoadingText(`جاري الإرسال... ${i + 1}/${selectedArray.length} (${progress}%)`);
        
        // Wait 3 seconds before next message (except last one)
        if (i < selectedArray.length - 1) {
            await sleep(3000);
        }
    }
    
    hideLoading();
    displayContacts();
    
    showToast(`✅ تم إرسال ${successCount} رسالة بنجاح!`, 'success');
    
    // Clear selection
    selectedContacts.clear();
    updateSelectedCount();
    updateStats();
}

function personalizeMessage(message, contact) {
    return message
        .replace(/\{\{الاسم\}\}/g, contact.name)
        .replace(/\{\{الرقم\}\}/g, contact.phone);
}

// ===================================
// Message Templates
// ===================================
async function loadTemplates() {
    try {
        const response = await fetch('/api/templates');
        const result = await response.json();
        
        if (result.success) {
            messageTemplates = result.templates;
            displayTemplates();
        }
    } catch (error) {
        console.error('Error loading templates:', error);
        // Use default templates
        messageTemplates = [
            {
                id: 1,
                name: 'رسالة ترحيبية',
                content: 'مرحباً {{الاسم}}! 👋\n\nنحن سعداء بالتواصل معك.'
            },
            {
                id: 2,
                name: 'عرض خاص',
                content: 'عزيزي {{الاسم}}،\n\n🎉 لدينا عرض خاص لك!\nتخفيضات تصل إلى 50%\n\nلا تفوت الفرصة! 🔥'
            },
            {
                id: 3,
                name: 'تذكير',
                content: 'مرحباً {{الاسم}},\n\nهذا تذكير بخصوص... ⏰'
            }
        ];
        displayTemplates();
    }
}

function displayTemplates() {
    const grid = document.getElementById('templatesGrid');
    if (!grid) return;
    
    grid.innerHTML = messageTemplates.map(template => `
        <div class="template-card" onclick="useTemplate(${template.id})">
            <h4>${escapeHtml(template.name)}</h4>
            <p>${escapeHtml(template.content.substring(0, 80))}${template.content.length > 80 ? '...' : ''}</p>
        </div>
    `).join('');
}

function useTemplate(templateId) {
    const template = messageTemplates.find(t => t.id === templateId);
    if (template) {
        document.getElementById('messageText').value = template.content;
        updateCharCount();
        showToast(`تم استخدام قالب: ${template.name}`, 'success');
    }
}

function toggleTemplates() {
    showToast('ميزة إضافة القوالب قريباً!', 'info');
}

// ===================================
// Message Editor Functions
// ===================================
function insertVariable(variable) {
    const textarea = document.getElementById('messageText');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    
    textarea.value = text.substring(0, start) + variable + text.substring(end);
    textarea.focus();
    textarea.selectionStart = textarea.selectionEnd = start + variable.length;
    
    updateCharCount();
}

function insertEmoji(emoji) {
    insertVariable(emoji);
}

function updateCharCount() {
    const textarea = document.getElementById('messageText');
    const charCount = document.getElementById('charCount');
    const count = textarea.value.length;
    
    charCount.textContent = `${count} حرف`;
    
    if (count > 1000) {
        charCount.style.color = 'var(--danger)';
    } else if (count > 500) {
        charCount.style.color = 'var(--warning)';
    } else {
        charCount.style.color = 'var(--gray)';
    }
}

function previewMessage() {
    const message = document.getElementById('messageText').value;
    
    if (!message.trim()) {
        showToast('الرجاء كتابة رسالة أولاً', 'warning');
        return;
    }
    
    const sampleContact = contacts.length > 0 ? contacts[0] : {
        name: 'أحمد محمد',
        phone: '01234567890'
    };
    
    const preview = personalizeMessage(message, sampleContact);
    
    alert(`معاينة الرسالة:\n\n${preview}\n\n(تم استخدام بيانات ${sampleContact.name} كمثال)`);
}

// ===================================
// Export Contacts
// ===================================
async function exportContacts() {
    if (contacts.length === 0) {
        showToast('لا توجد جهات اتصال للتصدير', 'warning');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch('/api/export', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ contacts })
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `contacts_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            showToast('تم تصدير جهات الاتصال بنجاح!', 'success');
        } else {
            throw new Error('Export failed');
        }
    } catch (error) {
        console.error('Export error:', error);
        showToast('حدث خطأ في تصدير الملف', 'error');
    } finally {
        hideLoading();
    }
}

function clearContacts() {
    const confirmed = confirm('هل تريد حذف جميع جهات الاتصال؟\n\nلا يمكن التراجع عن هذا الإجراء.');
    
    if (confirmed) {
        contacts = [];
        filteredContacts = [];
        selectedContacts.clear();
        currentPage = 1;
        
        document.getElementById('contactsSection').style.display = 'none';
        document.getElementById('fileInput').value = '';
        
        showToast('تم حذف جميع جهات الاتصال', 'success');
        updateStats();
    }
}

// ===================================
// Statistics
// ===================================
function updateStats() {
    const totalMessages = contacts.filter(c => c.status === 'sent').length;
    const totalContacts = contacts.length;
    
    animateCounter('totalMessages', totalMessages);
    animateCounter('totalContacts', totalContacts);
}

function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 1000;
    const start = parseInt(element.textContent) || 0;
    const increment = (targetValue - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (
            (increment > 0 && current >= targetValue) ||
            (increment < 0 && current <= targetValue)
        ) {
            current = targetValue;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

function animateCounters() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                updateStats();
                observer.unobserve(entry.target);
            }
        });
    });
    
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        observer.observe(heroSection);
    }
}

// ===================================
// UI Helpers
// ===================================
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');
    const toastIcon = toast.querySelector('.toast-icon');
    
    // Set message
    toastMessage.textContent = message;
    
    // Set icon and class
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toastIcon.className = `toast-icon fas ${icons[type] || icons.info}`;
    
    // Show toast
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.add('active');
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.remove('active');
}

function updateLoadingText(text) {
    const overlay = document.getElementById('loadingOverlay');
    const p = overlay.querySelector('p');
    if (p) {
        p.textContent = text;
    }
}

function showProgress() {
    const progressDiv = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    progressDiv.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = 'جاري الرفع...';
    
    // Simulate progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += 10;
        progressFill.style.width = `${progress}%`;
        
        if (progress >= 90) {
            clearInterval(interval);
        }
    }, 100);
}

function hideProgress() {
    const progressDiv = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    
    progressFill.style.width = '100%';
    
    setTimeout(() => {
        progressDiv.style.display = 'none';
        progressFill.style.width = '0%';
    }, 500);
}

// ===================================
// Utility Functions
// ===================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getStatusText(status) {
    const statusMap = {
        pending: 'قيد الانتظار',
        sent: 'تم الإرسال',
        failed: 'فشل'
    };
    return statusMap[status] || status;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===================================
// Smooth Scroll for Navigation
// ===================================
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
});

// ===================================
// Console Welcome Message
// ===================================
console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║        🚀 واتساب ماسنجر بروفشنال 🚀               ║
║                                                   ║
║        Developed with ❤️ by Your Team            ║
║                                                   ║
║        Version: 1.0.0                            ║
║        Status: ✅ Ready                           ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
`);
