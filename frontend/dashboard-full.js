// dashboard.js - Complete Officer Dashboard Implementation

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    const user = auth.getUser();
    if (!user || user.role !== 'officer') {
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize dashboard
    initializeDashboard();
    loadStatistics();
    refreshTable();
    
    // Setup navigation
    setupNavigation();
    
    // Setup event listeners
    setupEventListeners();
    
    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadStatistics();
        refreshTable();
    }, 30000);
});

function initializeDashboard() {
    const user = auth.getUser();
    
    // Display officer info
    document.getElementById('officerName').textContent = user.name;
    document.getElementById('officerRole').textContent = user.department || 'Officer';
    
    // Display current date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dashboardDate').textContent = new Date().toLocaleDateString('en-US', dateOptions);
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.dashboard-nav');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked
            item.classList.add('active');
            
            // Show corresponding section
            const sectionId = item.id.replace('nav', '').toLowerCase() + 'Section';
            showSection(sectionId);
        });
    });
    
    // Logout handler
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            auth.logout();
            window.location.href = 'login.html';
        }
    });
}

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.style.display = 'block';
        
        // Load section-specific data
        if (sectionId === 'analyticsSection' && window.analytics) {
            analytics.updateAllCharts();
        }
        
        // Ensure queries are visible when showing overview
        if (sectionId === 'overviewSection') {
            // Scroll to queries table
            setTimeout(() => {
                const queriesTable = document.getElementById('queriesTable');
                if (queriesTable) {
                    queriesTable.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }, 100);
        }
    }
}

function setupEventListeners() {
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', () => {
        loadStatistics();
        refreshTable();
        if (window.analytics) {
            analytics.updateAllCharts();
        }
    });
    
    // Filter handlers
    document.getElementById('filterStatus').addEventListener('change', refreshTable);
    document.getElementById('filterUrgency').addEventListener('change', refreshTable);
    
    // Export data
    document.getElementById('exportData').addEventListener('click', exportData);
    
    // View urgent button
    const urgentBtn = document.getElementById('viewUrgentBtn');
    if (urgentBtn) {
        urgentBtn.addEventListener('click', () => {
            document.getElementById('filterUrgency').value = 'high';
            refreshTable();
        });
    }
    
    // All Queries navigation should show the overview section with queries
    document.getElementById('navQueries').addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all nav items
        document.querySelectorAll('.dashboard-nav').forEach(nav => nav.classList.remove('active'));
        
        // Add active class to Queries nav
        document.getElementById('navQueries').classList.add('active');
        
        // Show overview section (which contains the queries table)
        showSection('overviewSection');
        
        // Scroll to queries table
        setTimeout(() => {
            const queriesTable = document.getElementById('queriesTable');
            if (queriesTable) {
                queriesTable.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    });
}

// API functions
async function loadQueries() {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.GET_QUERIES);
        return response;
    } catch (error) {
        console.error('Error loading queries:', error);
        return [];
    }
}

async function loadStatistics() {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.STATISTICS);
        const stats = response;
        
        // Update stats cards
        document.getElementById('totalQueries').textContent = stats.total;
        document.getElementById('openCount').textContent = stats.open;
        document.getElementById('assignedCount').textContent = stats.assigned;
        document.getElementById('resolvedCount').textContent = stats.resolved;
        
        // Update growth indicator (simplified for demo)
        const growthEl = document.getElementById('queryGrowth');
        if (growthEl) {
            growthEl.textContent = `${stats.thisWeek > 0 ? '+' : ''}${stats.thisWeek || 0}%`;
            growthEl.parentElement.className = stats.thisWeek >= 0 ? 'text-success' : 'text-danger';
        }
        
        // Show urgent alert if needed
        if (stats.urgent > 0) {
            const urgentAlert = document.getElementById('urgentAlert');
            if (urgentAlert) {
                urgentAlert.style.display = 'flex';
                document.getElementById('urgentCount').textContent = stats.urgent;
            }
        }
        
        return stats;
    } catch (error) {
        console.error('Error loading statistics:', error);
        return {
            total: 0,
            open: 0,
            assigned: 0,
            resolved: 0,
            urgent: 0,
            thisWeek: 0
        };
    }
}

async function refreshTable() {
    const statusFilter = document.getElementById('filterStatus').value;
    const urgencyFilter = document.getElementById('filterUrgency').value;
    
    let queries = await loadQueries();
    
    // Sort by urgency and date
    queries.sort((a, b) => {
        if (a.urgency === 'high' && b.urgency !== 'high') return -1;
        if (b.urgency === 'high' && a.urgency !== 'high') return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // Apply filters
    if (statusFilter !== 'all') {
        queries = queries.filter(q => q.status === statusFilter);
    }
    
    if (urgencyFilter === 'high') {
        queries = queries.filter(q => q.urgency === 'high');
    } else if (urgencyFilter === 'normal') {
        queries = queries.filter(q => q.urgency !== 'high');
    }
    
    // Render table
    const tbody = document.querySelector('#queriesTable tbody');
    tbody.innerHTML = '';
    
    if (queries.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-5 text-muted">
                    <i class="fas fa-inbox fa-3x mb-3 opacity-50"></i>
                    <div>No queries found</div>
                </td>
            </tr>
        `;
    } else {
        queries.forEach(q => {
            const row = createQueryRow(q);
            tbody.appendChild(row);
        });
    }
    
    // Update counts
    document.getElementById('shownCount').textContent = queries.length;
    document.getElementById('totalCount').textContent = (await loadQueries()).length;
    
    // Highlight the queries section
    highlightQueriesSection();
}

function highlightQueriesSection() {
    // Add a temporary highlight to the queries section to make it more visible
    const queriesSection = document.querySelector('#overviewSection .card');
    if (queriesSection) {
        queriesSection.classList.add('farmer-queries-section');
        setTimeout(() => {
            queriesSection.classList.remove('farmer-queries-section');
        }, 2000);
    }
}

function createQueryRow(query) {
    const tr = document.createElement('tr');
    tr.className = query.urgency === 'high' ? 'table-warning urgent-query' : 'farmer-query-row';
    
    const createdDate = new Date(query.createdAt).toLocaleDateString();
    const statusClass = getStatusBadgeClass(query.status);
    
    tr.innerHTML = `
        <td><strong>#${query.id}</strong></td>
        <td>${escapeHtml(query.name)}</td>
        <td>${escapeHtml(query.location || 'N/A')}</td>
        <td>${query.cropType || 'N/A'}</td>
        <td>
            <span class="query-preview">${escapeHtml(query.text.substring(0, 50))}...</span>
        </td>
        <td>${createdDate}</td>
        <td>
            <span class="badge ${statusClass}">${query.status}</span>
            ${query.urgency === 'high' ? '<span class="badge bg-danger ms-1">Urgent</span>' : ''}
        </td>
        <td>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-primary" onclick="viewQueryDetails(${query.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-outline-success" onclick="replyToQuery(${query.id})" title="Reply">
                    <i class="fas fa-reply"></i>
                </button>
                ${query.status !== 'assigned' ? `
                    <button class="btn btn-outline-info" onclick="assignQuery(${query.id})" title="Assign to me">
                        <i class="fas fa-user-check"></i>
                    </button>
                ` : ''}
            </div>
        </td>
    `;
    
    return tr;
}

function getStatusBadgeClass(status) {
    const classes = {
        'open': 'bg-warning text-dark',
        'assigned': 'bg-info text-white',
        'resolved': 'bg-success text-white'
    };
    return classes[status] || 'bg-secondary text-white';
}

window.viewQueryDetails = async function(queryId) {
    try {
        const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.GET_QUERY}${queryId}`);
        const query = response.query;
        
        if (!query) return;
        
        const modalContent = document.getElementById('queryDetailContent');
        modalContent.innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">Query #${query.id}</h6>
                            <span class="badge ${getStatusBadgeClass(query.status)}">${query.status}</span>
                        </div>
                        <div class="card-body">
                            <div class="mb-3">
                                <strong>Farmer:</strong> ${escapeHtml(query.name)}<br>
                                <strong>Phone:</strong> ${query.phone || 'Not provided'}<br>
                                <strong>Location:</strong> ${escapeHtml(query.location || 'Not specified')}<br>
                                <strong>Crop Type:</strong> ${query.cropType || 'Not specified'}<br>
                                <strong>Category:</strong> <span class="badge bg-light text-dark">${query.category || 'general'}</span>
                                ${query.urgency === 'high' ? '<span class="badge bg-danger ms-1">Urgent</span>' : ''}
                            </div>
                            
                            <div class="mb-3">
                                <strong>Query Description:</strong>
                                <div class="border p-3 mt-1 bg-light rounded">${escapeHtml(query.text)}</div>
                            </div>
                            
                            ${query.reply ? `
                                <div class="alert alert-success">
                                    <strong><i class="fas fa-reply"></i> Your Response:</strong><br>
                                    ${escapeHtml(query.reply)}
                                    <div class="text-muted small mt-1">
                                        Replied on: ${new Date(query.repliedAt).toLocaleString()}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modal = new bootstrap.Modal(document.getElementById('detailModal'));
        modal.show();
        
        // Setup reply button
        document.getElementById('replyFromDetail').onclick = () => {
            modal.hide();
            replyToQuery(queryId);
        };
    } catch (error) {
        console.error('Error loading query details:', error);
        alert('Error loading query details');
    }
};

window.replyToQuery = async function(queryId) {
    try {
        const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.GET_QUERY}${queryId}`);
        const query = response.query;
        
        if (!query) return;
        
        const queryDetails = document.getElementById('queryDetails');
        queryDetails.innerHTML = `
            <div class="mb-2"><strong>Farmer:</strong> ${escapeHtml(query.name)}</div>
            <div class="mb-2"><strong>Location:</strong> ${escapeHtml(query.location || 'N/A')}</div>
            <div class="mb-2"><strong>Query:</strong></div>
            <div class="text-muted small">${escapeHtml(query.text.substring(0, 200))}...</div>
        `;
        
        // Clear previous reply if editing
        document.getElementById('replyText').value = query.reply || '';
        document.getElementById('markResolved').checked = query.status === 'resolved';
        
        const modal = new bootstrap.Modal(document.getElementById('replyModal'));
        modal.show();
        
        // Handle form submission
        const replyForm = document.getElementById('replyForm');
        replyForm.onsubmit = async (e) => {
            e.preventDefault();
            
            const replyText = document.getElementById('replyText').value.trim();
            const markResolved = document.getElementById('markResolved').checked;
            
            if (!replyText) {
                alert('Please enter your response');
                return;
            }
            
            try {
                // Update query
                await apiClient.put(`${API_CONFIG.ENDPOINTS.REPLY_QUERY}${queryId}/reply`, {
                    reply: replyText
                });
                
                modal.hide();
                await loadStatistics();
                await refreshTable();
                
                if (window.notifications) {
                    notifications.success('Response sent successfully!');
                }
            } catch (error) {
                console.error('Error sending response:', error);
                alert('Error sending response');
            }
        };
    } catch (error) {
        console.error('Error loading query:', error);
        alert('Error loading query');
    }
};

window.assignQuery = async function(queryId) {
    try {
        // Assign query to officer
        await apiClient.put(`${API_CONFIG.ENDPOINTS.ASSIGN_QUERY}${queryId}/assign`);
        
        await loadStatistics();
        await refreshTable();
        
        if (window.notifications) {
            notifications.success(`Query #${queryId} assigned to you`);
        }
    } catch (error) {
        console.error('Error assigning query:', error);
        alert('Error assigning query');
    }
};

function exportData() {
    // In a real implementation, this would export data from the API
    alert('Export functionality would be implemented in a full backend version');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Real-time character counter for reply
document.addEventListener('DOMContentLoaded', () => {
    const replyText = document.getElementById('replyText');
    const responseLength = document.getElementById('responseLength');
    
    if (replyText && responseLength) {
        replyText.addEventListener('input', () => {
            responseLength.textContent = replyText.value.length;
        });
    }
});