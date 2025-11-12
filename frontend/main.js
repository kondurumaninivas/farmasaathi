// main.js - Main application logic for farmer interface

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const user = auth.getUser();
    if (!user || user.role !== 'farmer') {
        // If not authenticated, redirect to login (except for login page)
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
            return;
        }
    } else {
        // If authenticated, update UI with user info
        document.getElementById('userName').textContent = user.name;
        loadWeatherWidget();
        loadMarketPrices();
        loadQueryHistory();
    }
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize components
    initializeComponents();
});

function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                auth.logout();
                window.location.href = 'login.html';
            }
        });
    }
    
    // Query form submission
    const queryForm = document.getElementById('queryForm');
    if (queryForm) {
        queryForm.addEventListener('submit', submitQuery);
    }
    
    // Voice recording
    const recordBtn = document.getElementById('recordBtn');
    if (recordBtn) {
        recordBtn.addEventListener('click', toggleRecording);
    }
    
    // Image upload
    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageUpload);
    }
    
    // Language selector
    const langSelector = document.getElementById('languageSelector');
    if (langSelector) {
        langSelector.addEventListener('change', function() {
            changeLanguage(this.value);
        });
    }
    
    // Translation toggle
    const translateBtn = document.getElementById('translateBtn');
    if (translateBtn) {
        translateBtn.addEventListener('click', toggleTranslation);
    }
}

function initializeComponents() {
    // Initialize any components that need initialization
    console.log('Components initialized');
}

// Query submission
async function submitQuery(e) {
    e.preventDefault();
    
    const queryText = document.getElementById('queryText').value.trim();
    const cropType = document.getElementById('cropType').value;
    const category = document.getElementById('queryCategory').value;
    
    if (!queryText) {
        alert('Please enter your query');
        return;
    }
    
    const user = auth.getUser();
    if (!user) {
        alert('You must be logged in to submit a query');
        return;
    }
    
    try {
        // Show loading state
        const submitBtn = document.getElementById('submitQueryBtn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';
        submitBtn.disabled = true;
        
        // Submit query to API
        const response = await apiClient.post(API_CONFIG.ENDPOINTS.SUBMIT_QUERY, {
            name: user.name,
            phone: user.phone,
            location: user.location || '',
            cropType: cropType,
            text: queryText,
            category: category
        });
        
        // Reset form
        document.getElementById('queryForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('voicePreview').innerHTML = '';
        
        // Show success message
        if (window.notifications) {
            notifications.success('Query submitted successfully!');
        }
        
        // Reload query history
        loadQueryHistory();
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
    } catch (error) {
        console.error('Error submitting query:', error);
        alert('Error submitting query: ' + (error.message || 'Unknown error'));
        
        // Reset button
        const submitBtn = document.getElementById('submitQueryBtn');
        submitBtn.innerHTML = 'Submit Query';
        submitBtn.disabled = false;
    }
}

// Voice recording functionality
let mediaRecorder;
let audioChunks = [];

async function toggleRecording() {
    const recordBtn = document.getElementById('recordBtn');
    const voicePreview = document.getElementById('voicePreview');
    
    if (recordBtn.classList.contains('recording')) {
        // Stop recording
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
        recordBtn.classList.remove('recording');
        recordBtn.innerHTML = '<i class="fas fa-microphone"></i> Record Voice';
    } else {
        // Start recording
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            
            mediaRecorder.ondataavailable = event => {
                audioChunks.push(event.data);
            };
            
            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                // In a real implementation, you would upload this to your server
                // For now, we'll just create a preview
                const audioUrl = URL.createObjectURL(audioBlob);
                voicePreview.innerHTML = `
                    <div class="mt-2">
                        <audio controls class="w-100">
                            <source src="${audioUrl}" type="audio/webm">
                            Your browser does not support the audio element.
                        </audio>
                        <small class="text-muted">Voice recording attached</small>
                    </div>
                `;
                
                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };
            
            mediaRecorder.start();
            recordBtn.classList.add('recording');
            recordBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Could not access microphone. Please check permissions.');
        }
    }
}

// Image upload handling
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const imagePreview = document.getElementById('imagePreview');
    
    // Check file type
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        e.target.value = '';
        return;
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        e.target.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        imagePreview.innerHTML = `
            <div class="mt-2">
                <img src="${e.target.result}" class="img-fluid rounded" style="max-height: 200px;">
                <small class="text-muted">Image attached</small>
            </div>
        `;
    };
    reader.readAsDataURL(file);
}

// Load weather widget
async function loadWeatherWidget() {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.WEATHER);
        const weather = response;
        
        const weatherWidget = document.getElementById('weatherWidget');
        if (weatherWidget) {
            weatherWidget.innerHTML = `
                <div class="d-flex align-items-center">
                    <div class="text-center me-3">
                        <i class="fas fa-sun fa-2x text-warning"></i>
                        <div class="fw-bold">${weather.temperature}°C</div>
                    </div>
                    <div>
                        <div>${weather.location}</div>
                        <div class="small text-muted">${weather.condition}</div>
                        <div class="small">Humidity: ${weather.humidity}%</div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading weather:', error);
    }
}

// Load market prices
async function loadMarketPrices() {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.MARKET_PRICES);
        const marketData = response;
        
        const marketPrices = document.getElementById('marketPrices');
        if (marketPrices) {
            let html = '<div class="row g-2">';
            marketData.crops.forEach(crop => {
                const changeClass = crop.change.startsWith('+') ? 'text-success' : 'text-danger';
                html += `
                    <div class="col-6">
                        <div class="p-2 bg-light rounded">
                            <div class="fw-bold">${crop.name}</div>
                            <div>₹${crop.price}/${crop.unit}</div>
                            <div class="${changeClass} small">${crop.change}</div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            marketPrices.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading market prices:', error);
    }
}

// Load query history
async function loadQueryHistory() {
    try {
        const response = await apiClient.get(API_CONFIG.ENDPOINTS.GET_QUERIES);
        const queries = response;
        
        const historyContainer = document.getElementById('queryHistory');
        if (historyContainer) {
            if (queries.length === 0) {
                historyContainer.innerHTML = `
                    <div class="text-center py-5 text-muted">
                        <i class="fas fa-inbox fa-3x mb-3 opacity-50"></i>
                        <div>No queries submitted yet</div>
                    </div>
                `;
            } else {
                // Sort by date (newest first)
                queries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                
                let html = '';
                queries.slice(0, 5).forEach(query => { // Show only last 5 queries
                    const createdDate = new Date(query.createdAt).toLocaleDateString();
                    const statusClass = getStatusBadgeClass(query.status);
                    
                    html += `
                        <div class="border-bottom py-3">
                            <div class="d-flex justify-content-between">
                                <strong>${query.category || 'General'}</strong>
                                <span class="badge ${statusClass}">${query.status}</span>
                            </div>
                            <div class="small text-muted mt-1">${query.text.substring(0, 60)}${query.text.length > 60 ? '...' : ''}</div>
                            <div class="small text-muted">${createdDate}</div>
                        </div>
                    `;
                });
                historyContainer.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading query history:', error);
    }
}

function getStatusBadgeClass(status) {
    const classes = {
        'open': 'bg-warning text-dark',
        'assigned': 'bg-info text-white',
        'resolved': 'bg-success text-white'
    };
    return classes[status] || 'bg-secondary text-white';
}

// Language functions
function changeLanguage(lang) {
    // In a real implementation, this would change the UI language
    console.log('Language changed to:', lang);
    if (window.notifications) {
        notifications.info(`Language changed to ${lang}`);
    }
}

function toggleTranslation() {
    // In a real implementation, this would toggle AI translation
    if (window.notifications) {
        notifications.info('Translation feature would be implemented with AI services');
    }
}

// AI Chatbot integration
document.addEventListener('DOMContentLoaded', function() {
    const chatbotBtn = document.getElementById('chatbotBtn');
    if (chatbotBtn) {
        chatbotBtn.addEventListener('click', function() {
            // In a real implementation, this would open the AI chatbot
            if (window.notifications) {
                notifications.info('AI Chatbot would be integrated with GPT or Gemini');
            }
        });
    }
});