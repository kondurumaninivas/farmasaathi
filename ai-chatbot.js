// ai-chatbot.js - AI Chatbot Assistant Component

class AIChatbot {
    constructor() {
        this.isOpen = false;
        this.currentLanguage = localStorage.getItem('language') || 'en';
        this.chatHistory = [];
        this.currentAudio = null;
        this.init();
    }

    init() {
        this.createChatWidget();
        this.attachEventListeners();
        this.loadChatHistory();
    }

    createChatWidget() {
        const chatWidget = document.createElement('div');
        chatWidget.id = 'ai-chatbot-widget';
        chatWidget.innerHTML = `
            <!-- Chat Toggle Button -->
            <button id="chat-toggle-btn" class="chat-toggle-btn" aria-label="Open AI Assistant">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <span class="chat-badge" id="chat-badge" style="display:none;">1</span>
            </button>

            <!-- Chat Window -->
            <div id="chat-window" class="chat-window" style="display:none;">
                <!-- Header -->
                <div class="chat-header">
                    <div class="chat-header-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                        </svg>
                        <span>FarmaSathi AI</span>
                    </div>
                    <div class="chat-header-actions">
                        <button id="clear-chat-btn" class="chat-icon-btn" title="Clear chat">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                        <button id="minimize-chat-btn" class="chat-icon-btn" title="Minimize">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="chat-quick-actions" id="quick-actions">
                    <button class="quick-action-btn" data-question="weather">
                        ☀️ Today's Weather
                    </button>
                    <button class="quick-action-btn" data-question="price">
                        💰 Market Prices
                    </button>
                    <button class="quick-action-btn" data-question="pest">
                        🐛 Pest Control
                    </button>
                    <button class="quick-action-btn" data-question="disease">
                        🌿 Disease Help
                    </button>
                </div>

                <!-- Messages Container -->
                <div id="chat-messages" class="chat-messages">
                    <div class="chat-message bot-message">
                        <div class="message-avatar">🤖</div>
                        <div class="message-content">
                            <div class="message-text">
                                ${this.getWelcomeMessage()}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Typing Indicator -->
                <div id="typing-indicator" class="typing-indicator" style="display:none;">
                    <div class="message-avatar">🤖</div>
                    <div class="typing-dots">
                        <span></span><span></span><span></span>
                    </div>
                </div>

                <!-- Input Area -->
                <div class="chat-input-area">
                    <textarea 
                        id="chat-input" 
                        class="chat-input" 
                        placeholder="${this.getInputPlaceholder()}"
                        rows="1"
                    ></textarea>
                    <button id="voice-input-btn" class="chat-icon-btn" title="Voice input">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                            <line x1="12" y1="19" x2="12" y2="23"></line>
                            <line x1="8" y1="23" x2="16" y2="23"></line>
                        </svg>
                    </button>
                    <button id="send-message-btn" class="chat-send-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(chatWidget);
    }

    attachEventListeners() {
        // Toggle chat
        document.getElementById('chat-toggle-btn').addEventListener('click', () => {
            this.toggleChat();
        });

        // Minimize chat
        document.getElementById('minimize-chat-btn').addEventListener('click', () => {
            this.toggleChat();
        });

        // Send message
        document.getElementById('send-message-btn').addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key to send
        const input = document.getElementById('chat-input');
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea
        input.addEventListener('input', () => {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        });

        // Quick actions
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.dataset.question;
                this.handleQuickAction(question);
            });
        });

        // Clear chat
        document.getElementById('clear-chat-btn').addEventListener('click', () => {
            this.clearChat();
        });

        // Voice input
        document.getElementById('voice-input-btn').addEventListener('click', () => {
            this.startVoiceInput();
        });
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        const chatWindow = document.getElementById('chat-window');
        const badge = document.getElementById('chat-badge');
        
        if (this.isOpen) {
            chatWindow.style.display = 'flex';
            badge.style.display = 'none';
            this.scrollToBottom();
        } else {
            chatWindow.style.display = 'none';
        }
    }

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message to UI
        this.addUserMessage(message);
        input.value = '';
        input.style.height = 'auto';

        // Show typing indicator
        this.showTyping(true);

        try {
            // Try to send to API
            const response = await apiClient.request(API_CONFIG.ENDPOINTS.CHAT_MESSAGE, {
                method: 'POST',
                body: JSON.stringify({
                    message: message,
                    language: this.currentLanguage,
                    include_audio: true,
                    context: {
                        location: localStorage.getItem('userLocation') || 'India'
                    }
                })
            });

            // Hide typing indicator
            this.showTyping(false);

            // Add bot response
            this.addBotMessage(response);

        } catch (error) {
            // Use offline fallback if backend is not available
            this.showTyping(false);
            const fallbackResponse = this.getOfflineResponse(message);
            this.addBotMessage(fallbackResponse);
            console.log('Using offline mode:', error.message);
        }
    }

    addUserMessage(text) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message user-message';
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-text">${this.escapeHtml(text)}</div>
            </div>
            <div class="message-avatar">👤</div>
        `;
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addBotMessage(response) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message bot-message';
        
        let audioHtml = '';
        if (response.audio_url) {
            audioHtml = `
                <button class="play-audio-btn" onclick="aiChatbot.playAudio('${response.audio_url}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                    Play Audio
                </button>
            `;
        }

        messageDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="message-text">${this.formatMessage(response.message)}</div>
                ${audioHtml}
                ${this.formatDataCard(response.data, response.type)}
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // Auto-play audio if available
        if (response.audio_url) {
            this.playAudio(response.audio_url);
        }
    }

    formatMessage(text) {
        // Convert newlines to <br>
        return this.escapeHtml(text).replace(/\n/g, '<br>');
    }

    formatDataCard(data, type) {
        if (!data) return '';

        if (type === 'weather') {
            return `
                <div class="data-card weather-card">
                    <div class="data-row">
                        <span>🌡️ Temperature:</span>
                        <strong>${data.temp}°C</strong>
                    </div>
                    <div class="data-row">
                        <span>💧 Humidity:</span>
                        <strong>${data.humidity}%</strong>
                    </div>
                    <div class="data-row">
                        <span>☁️ Condition:</span>
                        <strong>${data.condition}</strong>
                    </div>
                </div>
            `;
        }

        if (type === 'market' && data.avg > 0) {
            return `
                <div class="data-card market-card">
                    <div class="data-row">
                        <span>💰 Average Price:</span>
                        <strong>₹${data.avg}/${data.unit}</strong>
                    </div>
                    <div class="data-row">
                        <span>📊 Range:</span>
                        <strong>₹${data.min} - ₹${data.max}</strong>
                    </div>
                    <div class="data-row">
                        <span>📈 Trend:</span>
                        <strong class="trend-${data.trend}">${data.trend}</strong>
                    </div>
                </div>
            `;
        }

        return '';
    }

    playAudio(audioUrl) {
        // Stop current audio if playing
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }

        // Play new audio
        this.currentAudio = new Audio(API_CONFIG.BASE_URL + audioUrl);
        this.currentAudio.play().catch(err => {
            console.error('Audio play error:', err);
        });
    }

    showTyping(show) {
        const indicator = document.getElementById('typing-indicator');
        indicator.style.display = show ? 'flex' : 'none';
        if (show) this.scrollToBottom();
    }

    handleQuickAction(action) {
        const questions = {
            'weather': this.getTranslation('quick_weather'),
            'price': this.getTranslation('quick_price'),
            'pest': this.getTranslation('quick_pest'),
            'disease': this.getTranslation('quick_disease')
        };

        const input = document.getElementById('chat-input');
        input.value = questions[action] || questions['weather'];
        this.sendMessage();
    }

    async clearChat() {
        if (!confirm('Clear all chat history?')) return;

        try {
            await apiClient.request(API_CONFIG.ENDPOINTS.CHAT_HISTORY, {
                method: 'DELETE'
            });

            // Clear UI
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.innerHTML = `
                <div class="chat-message bot-message">
                    <div class="message-avatar">🤖</div>
                    <div class="message-content">
                        <div class="message-text">${this.getWelcomeMessage()}</div>
                    </div>
                </div>
            `;

            this.chatHistory = [];
        } catch (error) {
            console.error('Clear chat error:', error);
        }
    }

    async loadChatHistory() {
        try {
            const history = await apiClient.request(API_CONFIG.ENDPOINTS.CHAT_HISTORY, {
                method: 'GET'
            });

            if (history && history.length > 0) {
                // Show last 5 messages
                const recentMessages = history.slice(0, 5).reverse();
                recentMessages.forEach(chat => {
                    this.addUserMessage(chat.user_message);
                    this.addBotMessage({
                        message: chat.bot_response,
                        audio_url: chat.audio_url
                    });
                });
            }
        } catch (error) {
            // Silently fail - offline mode works without history
            console.log('Running in offline mode - chat history not available');
        }
    }

    startVoiceInput() {
        // Use existing voice recorder if available
        if (typeof VoiceRecorder !== 'undefined') {
            alert('Voice input coming soon! Use the query form for voice recording.');
        } else {
            alert('Voice input is not available. Please type your message.');
        }
    }

    scrollToBottom() {
        setTimeout(() => {
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getWelcomeMessage() {
        const messages = {
            en: "Hello! 👋 I'm your FarmaSathi AI helper. Ask me about weather, market prices, pest control, or any farming question!",
            hi: "नमस्ते! 👋 मैं आपका FarmaSathi AI सहायक हूं। मुझसे मौसम, बाजार भाव, कीट नियंत्रण या किसी भी कृषि प्रश्न के बारे में पूछें!",
        };
        return messages[this.currentLanguage] || messages.en;
    }

    getInputPlaceholder() {
        const placeholders = {
            en: "Type your question here...",
            hi: "अपना सवाल यहां लिखें...",
        };
        return placeholders[this.currentLanguage] || placeholders.en;
    }

    getTranslation(key) {
        const translations = {
            quick_weather: {
                en: "What is today's weather?",
                hi: "आज का मौसम कैसा है?"
            },
            quick_price: {
                en: "What are the current market prices?",
                hi: "वर्तमान बाजार भाव क्या हैं?"
            },
            quick_pest: {
                en: "How do I control pests in my crops?",
                hi: "मैं अपनी फसलों में कीटों को कैसे नियंत्रित करूं?"
            },
            quick_disease: {
                en: "My plants look sick, what should I do?",
                hi: "मेरे पौधे बीमार लग रहे हैं, मुझे क्या करना चाहिए?"
            }
        };

        return translations[key]?.[this.currentLanguage] || translations[key]?.en || '';
    }

    getOfflineResponse(message) {
        const msg = message.toLowerCase();
        const lang = this.currentLanguage || 'en';
        
        // Weather-related keywords
        if (msg.match(/weather|climat|temperature|rain|forecast|humid|wind|sun|cloud|storm|wheather/) || msg.includes('मौसम') || msg.includes('వాతావరణం')) {
            // Extract city and show city-specific weather
            const cityName = this.extractCityName(msg);
            const weatherData = this.getCityWeatherData(cityName);
            return {
                message: this.getCityWeather(cityName, lang),
                data: { temp: weatherData.temp, humidity: weatherData.humidity, condition: weatherData.condition },
                type: 'weather'
            };
        }
        
        // Market/Price-related keywords
        if (msg.match(/price|market|sell|buy|mandi|rate|cost|value/) || msg.includes('कीमत') || msg.includes('बाजार')) {
            return {
                message: this.translate('market_response', lang),
                data: { min: 1800, max: 2200, avg: 2000, unit: 'quintal', trend: 'stable' },
                type: 'market'
            };
        }
        
        // Pest control keywords
        if (msg.match(/pest|insect|bug|worm|caterpillar|aphid|locust|attack/) || msg.includes('कीट')) {
            return {
                message: this.translate('pest_response', lang),
                type: 'general'
            };
        }
        
        // Disease-related keywords
        if (msg.match(/disease|sick|infection|fungus|bacteria|virus|rot|blight|wilt|spot|mold/) || msg.includes('रोग')) {
            return {
                message: this.translate('disease_response', lang),
                type: 'general'
            };
        }
        
        // Fertilizer/Nutrition keywords
        if (msg.match(/fertili[zs]er|nutrient|npk|nitrogen|phosphorus|potassium|manure|compost|urea/) || msg.includes('खाद')) {
            return {
                message: this.translate('fertilizer_response', lang),
                type: 'general'
            };
        }
        
        // Irrigation/Water keywords
        if (msg.match(/water|irrigat|drip|spray|pump|well|canal|drought/) || msg.includes('पानी') || msg.includes('सिंचाई')) {
            return {
                message: this.translate('irrigation_response', lang),
                type: 'general'
            };
        }
        
        // Planting/Sowing keywords
        if (msg.match(/plant|sow|seed|germination|spacing|depth|transplant/) || msg.includes('बोना') || msg.includes('बीज')) {
            return {
                message: this.translate('planting_response', lang),
                type: 'general'
            };
        }
        
        // Harvesting keywords
        if (msg.match(/harvest|crop|yield|produce|reap|mature|ready/) || msg.includes('कटाई') || msg.includes('फसल')) {
            return {
                message: this.translate('harvest_response', lang),
                type: 'general'
            };
        }
        
        // Soil-related keywords
        if (msg.match(/soil|land|earth|clay|sandy|loam|ph|texture/) || msg.includes('मिट्टी')) {
            // Check for specific crop in question
            if (msg.includes('rice') || msg.includes('paddy') || msg.includes('धान')) {
                return {
                    message: this.translate('soil_rice', lang),
                    type: 'general'
                };
            }
            if (msg.includes('wheat') || msg.includes('गेहूं')) {
                return {
                    message: this.translate('soil_wheat', lang),
                    type: 'general'
                };
            }
            if (msg.includes('cotton') || msg.includes('कपास')) {
                return {
                    message: this.translate('soil_cotton', lang),
                    type: 'general'
                };
            }
            if (msg.includes('tomato') || msg.includes('vegetable') || msg.includes('टमाटर')) {
                return {
                    message: this.translate('soil_vegetable', lang),
                    type: 'general'
                };
            }
            if (msg.includes('sugarcane') || msg.includes('गन्ना')) {
                return {
                    message: this.translate('soil_sugarcane', lang),
                    type: 'general'
                };
            }
            // General soil response
            return {
                message: this.translate('soil_general', lang),
                type: 'general'
            };
        }
        
        // Crop varieties keywords
        if (msg.match(/variety|varieties|hybrid|cultivar|strain|species/) || msg.includes('किस्म')) {
            return {
                message: this.translate('variety_response', lang),
                type: 'general'
            };
        }
        
        // Government schemes keywords - Check for specific schemes FIRST
        if (msg.match(/pm.*kisan|pmkisan|kisan.*samman/i) || msg.includes('पीएम किसान')) {
            return {
                message: this.translate('scheme_pmkisan', lang),
                type: 'general'
            };
        }
        
        if (msg.match(/crop.*insurance|pmfby|fasal.*bima/i) || msg.includes('फसल बीमा')) {
            return {
                message: this.translate('scheme_pmfby', lang),
                type: 'general'
            };
        }
        
        if (msg.match(/kisan.*credit.*card|kcc/i) || msg.includes('किसान क्रेडिट')) {
            return {
                message: this.translate('scheme_kcc', lang),
                type: 'general'
            };
        }
        
        if (msg.match(/soil.*health.*card|mitti.*card/i) || msg.includes('मृदा स्वास्थ्य')) {
            return {
                message: this.translate('scheme_soilcard', lang),
                type: 'general'
            };
        }
        
        if (msg.match(/tractor.*subsidy|equipment.*subsidy|machinery/i) || msg.includes('ट्रैक्टर')) {
            return {
                message: this.translate('scheme_subsidy', lang),
                type: 'general'
            };
        }
        
        if (msg.match(/msp|minimum.*support.*price|guarantee.*price/i) || msg.includes('न्यूनतम समर्थन')) {
            return {
                message: this.translate('scheme_msp', lang),
                type: 'general'
            };
        }
        
        // General schemes keywords
        if (msg.match(/scheme|subsidy|loan|credit|insurance|support|government|yojana/) || msg.includes('योजना') || msg.includes('सब्सिडी')) {
            return {
                message: this.translate('scheme_response', lang),
                type: 'general'
            };
        }
        
        // Livestock/Animal husbandry keywords
        if (msg.match(/cow|buffalo|goat|sheep|poultry|chicken|cattle|livestock|dairy|milk/) || msg.includes('गाय') || msg.includes('पशु')) {
            return {
                message: this.translate('livestock_response', lang),
                type: 'general'
            };
        }
        
        // Organic farming keywords
        if (msg.match(/organic|natural|chemical.*free|eco.*friendly|biodynamic/) || msg.includes('जैविक')) {
            return {
                message: this.translate('organic_farming', lang),
                type: 'general'
            };
        }
        
        // Crop rotation keywords
        if (msg.match(/rotation|crop.*cycle|alternate.*crop/) || msg.includes('फसल चक्र')) {
            return {
                message: this.translate('crop_rotation', lang),
                type: 'general'
            };
        }
        
        // Seed treatment keywords
        if (msg.match(/seed.*treat|treat.*seed|seed.*soak/) || msg.includes('बीज उपचार')) {
            return {
                message: this.translate('seed_treatment', lang),
                type: 'general'
            };
        }
        
        // Water management keywords
        if (msg.match(/water.*save|conserv.*water|rainwater|mulch/) || msg.includes('जल प्रबंधन')) {
            return {
                message: this.translate('water_management', lang),
                type: 'general'
            };
        }
        
        // Composting keywords
        if (msg.match(/compost|vermi|organic.*manure/) || msg.includes('कम्पोस्ट')) {
            return {
                message: this.translate('composting', lang),
                type: 'general'
            };
        }
        
        // Aphid/specific pest keywords
        if (msg.match(/aphid|white.*fly|jassid|thrip/) || msg.includes('एफिड')) {
            return {
                message: this.translate('pest_aphids', lang),
                type: 'general'
            };
        }
        
        // Monsoon preparation keywords
        if (msg.match(/monsoon|rainy.*season|kharif.*prep/) || msg.includes('मानसून')) {
            return {
                message: this.translate('monsoon_prep', lang),
                type: 'general'
            };
        }
        
        // Drought management keywords
        if (msg.match(/drought|dry.*spell|water.*scar/) || msg.includes('सूखा')) {
            return {
                message: this.translate('drought_management', lang),
                type: 'general'
            };
        }
        
        // Greeting
        if (msg.match(/hi|hello|hey|namaste|good|morning|evening/) || msg.includes('नमस्ते')) {
            return {
                message: this.translate('greeting', lang),
                type: 'general'
            };
        }
        
        // Thank you
        if (msg.match(/thank|thanks|grateful|appreciate/) || msg.includes('धन्यवाद')) {
            return {
                message: this.translate('thanks_response', lang),
                type: 'general'
            };
        }
        
        // Default intelligent response - analyze question
        return this.getSmartDefaultResponse(msg);
    }
    
    getTelanganaWeather(msg, lang) {
        // 30 major cities of Telangana with realistic weather data
        const telanganaWeather = {
            'hyderabad': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 15, tempTe: '32°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'warangal': { temp: 34, humidity: 52, condition: 'Sunny', wind: 12, tempTe: '34°C', conditionTe: 'ఎండగా' },
            'nizamabad': { temp: 33, humidity: 55, condition: 'Clear', wind: 10, tempTe: '33°C', conditionTe: 'స్పష్టమైన' },
            'khammam': { temp: 35, humidity: 60, condition: 'Hot & Humid', wind: 8, tempTe: '35°C', conditionTe: 'వేడి & తేమ' },
            'karimnagar': { temp: 33, humidity: 54, condition: 'Partly Cloudy', wind: 13, tempTe: '33°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'ramagundam': { temp: 34, humidity: 56, condition: 'Sunny', wind: 11, tempTe: '34°C', conditionTe: 'ఎండగా' },
            'mahbubnagar': { temp: 36, humidity: 48, condition: 'Hot', wind: 14, tempTe: '36°C', conditionTe: 'వేడిగా' },
            'nalgonda': { temp: 35, humidity: 50, condition: 'Sunny', wind: 12, tempTe: '35°C', conditionTe: 'ఎండగా' },
            'adilabad': { temp: 31, humidity: 62, condition: 'Pleasant', wind: 9, tempTe: '31°C', conditionTe: 'ఆహ్లాదకరమైన' },
            'suryapet': { temp: 34, humidity: 53, condition: 'Partly Cloudy', wind: 10, tempTe: '34°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'miryalaguda': { temp: 35, humidity: 51, condition: 'Sunny', wind: 11, tempTe: '35°C', conditionTe: 'ఎండగా' },
            'jagtial': { temp: 33, humidity: 57, condition: 'Clear', wind: 12, tempTe: '33°C', conditionTe: 'స్పష్టమైన' },
            'nirmal': { temp: 32, humidity: 59, condition: 'Partly Cloudy', wind: 10, tempTe: '32°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'kamareddy': { temp: 33, humidity: 56, condition: 'Sunny', wind: 13, tempTe: '33°C', conditionTe: 'ఎండగా' },
            'siddipet': { temp: 34, humidity: 54, condition: 'Clear', wind: 11, tempTe: '34°C', conditionTe: 'స్పష్టమైన' },
            'palwancha': { temp: 35, humidity: 61, condition: 'Hot & Humid', wind: 9, tempTe: '35°C', conditionTe: 'వేడి & తేమ' },
            'kothagudem': { temp: 35, humidity: 60, condition: 'Hot', wind: 10, tempTe: '35°C', conditionTe: 'వేడిగా' },
            'bodhan': { temp: 33, humidity: 55, condition: 'Partly Cloudy', wind: 12, tempTe: '33°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'sangareddy': { temp: 32, humidity: 57, condition: 'Pleasant', wind: 14, tempTe: '32°C', conditionTe: 'ఆహ్లాదకరమైన' },
            'metpally': { temp: 33, humidity: 56, condition: 'Sunny', wind: 11, tempTe: '33°C', conditionTe: 'ఎండగా' },
            'zahirabad': { temp: 34, humidity: 52, condition: 'Clear', wind: 13, tempTe: '34°C', conditionTe: 'స్పష్టమైన' },
            'medak': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 10, tempTe: '32°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'vikarabad': { temp: 31, humidity: 60, condition: 'Pleasant', wind: 12, tempTe: '31°C', conditionTe: 'ఆహ్లాదకరమైన' },
            'mancherial': { temp: 33, humidity: 55, condition: 'Sunny', wind: 11, tempTe: '33°C', conditionTe: 'ఎండగా' },
            'wanaparthy': { temp: 36, humidity: 49, condition: 'Hot', wind: 14, tempTe: '36°C', conditionTe: 'వేడిగా' },
            'bhongir': { temp: 34, humidity: 53, condition: 'Partly Cloudy', wind: 12, tempTe: '34°C', conditionTe: 'పాక్షికంగా మేఘావృతం' },
            'jangaon': { temp: 34, humidity: 54, condition: 'Sunny', wind: 10, tempTe: '34°C', conditionTe: 'ఎండగా' },
            'gadwal': { temp: 36, humidity: 47, condition: 'Hot', wind: 15, tempTe: '36°C', conditionTe: 'వేడిగా' },
            'bhupalpally': { temp: 32, humidity: 59, condition: 'Pleasant', wind: 11, tempTe: '32°C', conditionTe: 'ఆహ్లాదకరమైన' },
            'narayanpet': { temp: 35, humidity: 50, condition: 'Sunny', wind: 13, tempTe: '35°C', conditionTe: 'ఎండగా' }
        };
        
        // Search for city name in message
        for (const [city, weather] of Object.entries(telanganaWeather)) {
            if (msg.includes(city)) {
                const response = {
                    'en': `Weather in ${city.charAt(0).toUpperCase() + city.slice(1)}, Telangana:

🌡️ Temperature: ${weather.temp}°C
💧 Humidity: ${weather.humidity}%
☁️ Condition: ${weather.condition}
💨 Wind Speed: ${weather.wind} km/h

✅ Good conditions for farming activities. Plan irrigation accordingly.`,
                    'hi': `${city.charAt(0).toUpperCase() + city.slice(1)}, तेलंगाना का मौसम:

🌡️ तापमान: ${weather.temp}°C
💧 नमी: ${weather.humidity}%
☁️ स्थिति: ${weather.condition}
💨 हवा की गति: ${weather.wind} किमी/घंटा

✅ खेती के लिए अच्छी परिस्थितियां। सिंचाई योजना बनाएं।`,
                    'te': `${city.charAt(0).toUpperCase() + city.slice(1)}, తెలంగాణ వాతావరణం:

🌡️ ఉష్ణోగ్రత: ${weather.tempTe}
💧 తేమ: ${weather.humidity}%
☁️ పరిస్థితి: ${weather.conditionTe}
💨 గాలి వేగం: ${weather.wind} కిమీ/గంట

✅ వ్యవసాయ కార్యకలాపాలకు మంచి పరిస్థితులు. నీటిపారుదల ప్రణాళిక చేయండి.`,
                    'ta': `${city.charAt(0).toUpperCase() + city.slice(1)}, தெலங்கானா வானிலை:

🌡️ வெப்பநிலை: ${weather.temp}°C
💧 ஈரப்பதம்: ${weather.humidity}%
☁️ நிலை: ${weather.condition}
💨 காற்றின் வேகம்: ${weather.wind} கி.மீ/மணி

✅ விவசாயத்திற்கு நல்ல சூழ்நிலை.`,
                    'bn': `${city.charAt(0).toUpperCase() + city.slice(1)}, তেলেঙ্গানা আবহাওয়া:

🌡️ তাপমাত্রা: ${weather.temp}°C
💧 আর্দ্রতা: ${weather.humidity}%
☁️ অবস্থা: ${weather.condition}
💨 বাতাসের গতি: ${weather.wind} কিমি/ঘন্টা

✅ চাষাবাদের জন্য ভাল অবস্থা।`,
                    'mr': `${city.charAt(0).toUpperCase() + city.slice(1)}, तेलंगणा हवामान:

🌡️ तापमान: ${weather.temp}°C
💧 आर्द्रता: ${weather.humidity}%
☁️ स्थिती: ${weather.condition}
💨 वाऱ्याचा वेग: ${weather.wind} किमी/तास

✅ शेतीसाठी चांगली परिस्थिती।`
                };
                
                return {
                    message: response[lang] || response['en'],
                    data: { temp: weather.temp, humidity: weather.humidity, condition: weather.condition, city: city },
                    type: 'weather'
                };
            }
        }
        
        return null; // No city found
    }
    
    extractLocation(msg) {
        // Extract location from message - defaults to Hyderabad
        return 'Hyderabad,Telangana,India';
    }
    
    extractCityName(msg) {
        // Telangana cities
        const telangana = ['hyderabad', 'warangal', 'nizamabad', 'khammam', 'karimnagar', 'siddipet', 'siddhipet',
            'ramagundam', 'mahbubnagar', 'nalgonda', 'adilabad', 'suryapet', 'miryalaguda', 'jagtial',
            'nirmal', 'kamareddy', 'palwancha', 'kothagudem', 'bodhan', 'sangareddy', 'metpally',
            'zahirabad', 'medak', 'vikarabad', 'mancherial', 'wanaparthy', 'bhongir', 'jangaon',
            'gadwal', 'bhupalpally', 'narayanpet', 'secunderabad'];
        
        // Andhra Pradesh cities
        const andhrapradesh = ['visakhapatnam', 'vijayawada', 'guntur', 'nellore', 'kurnool', 'kakinada',
            'rajahmundry', 'tirupati', 'kadapa', 'vizag', 'vishakapatnam'];
        
        // All cities combined
        const allCities = [...telangana, ...andhrapradesh];
        
        for (const city of allCities) {
            if (msg.includes(city)) {
                // Normalize city names
                if (city === 'vizag' || city === 'vishakapatnam') return 'Visakhapatnam';
                if (city === 'siddhipet') return 'Siddipet';
                return city.charAt(0).toUpperCase() + city.slice(1);
            }
        }
        return 'Hyderabad'; // Default
    }
    
    getCityWeatherData(city) {
        const weatherData = {
            // Telangana Cities
            'Hyderabad': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 15, state: 'Telangana' },
            'Warangal': { temp: 34, humidity: 52, condition: 'Sunny', wind: 12, state: 'Telangana' },
            'Nizamabad': { temp: 33, humidity: 55, condition: 'Clear', wind: 10, state: 'Telangana' },
            'Khammam': { temp: 35, humidity: 60, condition: 'Hot & Humid', wind: 8, state: 'Telangana' },
            'Karimnagar': { temp: 33, humidity: 54, condition: 'Partly Cloudy', wind: 13, state: 'Telangana' },
            'Siddipet': { temp: 34, humidity: 54, condition: 'Clear', wind: 11, state: 'Telangana' },
            'Ramagundam': { temp: 34, humidity: 56, condition: 'Sunny', wind: 11, state: 'Telangana' },
            'Mahbubnagar': { temp: 36, humidity: 48, condition: 'Hot', wind: 14, state: 'Telangana' },
            'Nalgonda': { temp: 35, humidity: 50, condition: 'Sunny', wind: 12, state: 'Telangana' },
            'Adilabad': { temp: 31, humidity: 62, condition: 'Pleasant', wind: 9, state: 'Telangana' },
            'Suryapet': { temp: 34, humidity: 53, condition: 'Partly Cloudy', wind: 10, state: 'Telangana' },
            'Miryalaguda': { temp: 35, humidity: 51, condition: 'Sunny', wind: 11, state: 'Telangana' },
            'Jagtial': { temp: 33, humidity: 57, condition: 'Clear', wind: 12, state: 'Telangana' },
            'Nirmal': { temp: 32, humidity: 59, condition: 'Partly Cloudy', wind: 10, state: 'Telangana' },
            'Kamareddy': { temp: 33, humidity: 56, condition: 'Sunny', wind: 13, state: 'Telangana' },
            'Palwancha': { temp: 35, humidity: 61, condition: 'Hot & Humid', wind: 9, state: 'Telangana' },
            'Kothagudem': { temp: 35, humidity: 60, condition: 'Hot', wind: 10, state: 'Telangana' },
            'Bodhan': { temp: 33, humidity: 55, condition: 'Partly Cloudy', wind: 12, state: 'Telangana' },
            'Sangareddy': { temp: 32, humidity: 57, condition: 'Pleasant', wind: 14, state: 'Telangana' },
            'Secunderabad': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 15, state: 'Telangana' },
            
            // Andhra Pradesh Cities
            'Visakhapatnam': { temp: 30, humidity: 75, condition: 'Humid & Cloudy', wind: 18, state: 'Andhra Pradesh' },
            'Vijayawada': { temp: 35, humidity: 62, condition: 'Hot & Humid', wind: 10, state: 'Andhra Pradesh' },
            'Guntur': { temp: 36, humidity: 58, condition: 'Hot', wind: 12, state: 'Andhra Pradesh' },
            'Nellore': { temp: 34, humidity: 70, condition: 'Humid', wind: 14, state: 'Andhra Pradesh' },
            'Kurnool': { temp: 37, humidity: 45, condition: 'Very Hot', wind: 16, state: 'Andhra Pradesh' },
            'Kakinada': { temp: 32, humidity: 72, condition: 'Humid & Warm', wind: 15, state: 'Andhra Pradesh' },
            'Rajahmundry': { temp: 33, humidity: 68, condition: 'Warm & Humid', wind: 13, state: 'Andhra Pradesh' },
            'Tirupati': { temp: 33, humidity: 60, condition: 'Warm', wind: 11, state: 'Andhra Pradesh' },
            'Kadapa': { temp: 36, humidity: 50, condition: 'Hot', wind: 14, state: 'Andhra Pradesh' }
        };
        
        return weatherData[city] || weatherData['Hyderabad'];
    }
    
    getCityWeather(city, lang) {
        const weatherData = {
            // Telangana Cities
            'Hyderabad': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 15, state: 'Telangana' },
            'Warangal': { temp: 34, humidity: 52, condition: 'Sunny', wind: 12, state: 'Telangana' },
            'Nizamabad': { temp: 33, humidity: 55, condition: 'Clear', wind: 10, state: 'Telangana' },
            'Khammam': { temp: 35, humidity: 60, condition: 'Hot & Humid', wind: 8, state: 'Telangana' },
            'Karimnagar': { temp: 33, humidity: 54, condition: 'Partly Cloudy', wind: 13, state: 'Telangana' },
            'Siddipet': { temp: 34, humidity: 54, condition: 'Clear', wind: 11, state: 'Telangana' },
            'Ramagundam': { temp: 34, humidity: 56, condition: 'Sunny', wind: 11, state: 'Telangana' },
            'Mahbubnagar': { temp: 36, humidity: 48, condition: 'Hot', wind: 14, state: 'Telangana' },
            'Nalgonda': { temp: 35, humidity: 50, condition: 'Sunny', wind: 12, state: 'Telangana' },
            'Adilabad': { temp: 31, humidity: 62, condition: 'Pleasant', wind: 9, state: 'Telangana' },
            'Suryapet': { temp: 34, humidity: 53, condition: 'Partly Cloudy', wind: 10, state: 'Telangana' },
            'Miryalaguda': { temp: 35, humidity: 51, condition: 'Sunny', wind: 11, state: 'Telangana' },
            'Jagtial': { temp: 33, humidity: 57, condition: 'Clear', wind: 12, state: 'Telangana' },
            'Nirmal': { temp: 32, humidity: 59, condition: 'Partly Cloudy', wind: 10, state: 'Telangana' },
            'Kamareddy': { temp: 33, humidity: 56, condition: 'Sunny', wind: 13, state: 'Telangana' },
            'Palwancha': { temp: 35, humidity: 61, condition: 'Hot & Humid', wind: 9, state: 'Telangana' },
            'Kothagudem': { temp: 35, humidity: 60, condition: 'Hot', wind: 10, state: 'Telangana' },
            'Bodhan': { temp: 33, humidity: 55, condition: 'Partly Cloudy', wind: 12, state: 'Telangana' },
            'Sangareddy': { temp: 32, humidity: 57, condition: 'Pleasant', wind: 14, state: 'Telangana' },
            'Secunderabad': { temp: 32, humidity: 58, condition: 'Partly Cloudy', wind: 15, state: 'Telangana' },
            
            // Andhra Pradesh Cities
            'Visakhapatnam': { temp: 30, humidity: 75, condition: 'Humid & Cloudy', wind: 18, state: 'Andhra Pradesh' },
            'Vijayawada': { temp: 35, humidity: 62, condition: 'Hot & Humid', wind: 10, state: 'Andhra Pradesh' },
            'Guntur': { temp: 36, humidity: 58, condition: 'Hot', wind: 12, state: 'Andhra Pradesh' },
            'Nellore': { temp: 34, humidity: 70, condition: 'Humid', wind: 14, state: 'Andhra Pradesh' },
            'Kurnool': { temp: 37, humidity: 45, condition: 'Very Hot', wind: 16, state: 'Andhra Pradesh' },
            'Kakinada': { temp: 32, humidity: 72, condition: 'Humid & Warm', wind: 15, state: 'Andhra Pradesh' },
            'Rajahmundry': { temp: 33, humidity: 68, condition: 'Warm & Humid', wind: 13, state: 'Andhra Pradesh' },
            'Tirupati': { temp: 33, humidity: 60, condition: 'Warm', wind: 11, state: 'Andhra Pradesh' },
            'Kadapa': { temp: 36, humidity: 50, condition: 'Hot', wind: 14, state: 'Andhra Pradesh' }
        };
        
        const weather = weatherData[city] || weatherData['Hyderabad'];
        
        const responses = {
            'en': `Weather in ${city}, ${weather.state}:

🌡️ Temperature: ${weather.temp}°C
💧 Humidity: ${weather.humidity}%
☁️ Condition: ${weather.condition}
💨 Wind Speed: ${weather.wind} km/h

✅ Good conditions for farming. Plan irrigation accordingly.`,
            'hi': `${city}, ${weather.state} का मौसम:

🌡️ तापमान: ${weather.temp}°C
💧 नमी: ${weather.humidity}%
☁️ स्थिति: ${weather.condition}
💨 हवा: ${weather.wind} किमी/घंटा

✅ खेती के लिए अच्छी परिस्थिति।`,
            'te': `${city}, ${weather.state} వాతావరణం:

🌡️ ఉష్ణోగ్రత: ${weather.temp}°C
💧 తేమ: ${weather.humidity}%
☁️ పరిస్థితి: ${weather.condition}
💨 గాలి: ${weather.wind} కిమీ/గంట

✅ వ్యవసాయం కోసం మంచి పరిస్థితులు।`,
            'ta': `${city}, ${weather.state} வானிலை:

🌡️ வெப்பநிலை: ${weather.temp}°C
💧 ஈரப்பதம்: ${weather.humidity}%
☁️ நிலை: ${weather.condition}
💨 காற்று: ${weather.wind} கி.மீ/மணி

✅ விவசாயத்திற்கு நல்லது।`,
            'bn': `${city}, ${weather.state} আবহাওয়া:

🌡️ তাপমাত্রা: ${weather.temp}°C
💧 আর্দ্রতা: ${weather.humidity}%
☁️ অবস্থা: ${weather.condition}
💨 বাতাস: ${weather.wind} কিমি/ঘন্টা

✅ চাষের জন্য ভালো।`,
            'mr': `${city}, ${weather.state} हवामान:

🌡️ तापमान: ${weather.temp}°C
💧 आर्द्रता: ${weather.humidity}%
☁️ स्थिती: ${weather.condition}
💨 वारा: ${weather.wind} किमी/तास

✅ शेतीसाठी चांगले।`
        };
        
        return responses[lang] || responses['en'];
    }
    
    formatMessage(text) {
        // Convert newlines to <br>
        return text.replace(/\n/g, '<br>');
    }
    
    translate(key, lang) {
        const translations = {
            'weather_response': {
                'en': "Today's weather: Temperature 28°C, Humidity 65%, Partly cloudy. Wind speed 12 km/h. Good conditions for farming activities.",
                'hi': "आज का मौसम: तापमान 28°C, नमी 65%, आंशिक बादल। हवा की गति 12 किमी/घंटा। खेती के लिए अच्छी परिस्थितियां।",
                'te': "ఈ రోజు వాతావరణం: ఉష్ణోగ్రత 28°C, తేమ 65%, పాక్షికంగా మేఘాలు। గాలి వేగం 12 కిమీ/గంట। వేసవి కోసం మంచి పరిస్థితులు।",
                'ta': "இன்றைய வானிலை: வெப்பநிலை 28°C, ஈரப்பதம் 65%, சில மேகங்கள்। காற்றின் வேகம் 12 கி.மீ/மணி। விவசாயத்திற்கு நல்ல சூழநிலை।",
                'bn': "আজের আবহাওয়া: তাপমাত্রা 28°C, আর্দ্রতা 65%, আংশিক মেঘলা। বাতাসের গতি 12 কিমি/ঘন্টা। চাষাবাদের জন্য ভাল অবস্থা।",
                'mr': "आजचे हवामान: तापमान 28°C, आर्द्रता 65%, अंशतः ढगाळ। वार्याचा वेग 12 किमी/तास। शेतीसाठी चांगली परिस्थिती।"
            },
            'market_response': {
                'en': "Current market prices: Rice ₹2000/quintal, Wheat ₹2100/quintal, Cotton ₹5750/quintal, Tomato ₹1000/quintal. Prices updated today.",
                'hi': "वर्तमान बाजार भाव: चावल ₹2000/क्विंटल, गेहूं ₹2100/क्विंटल, कपास ₹5750/क्विंटल, टमाटर ₹1000/क्विंटल। आज की दरें।",
                'te': "ప్రస్తుత మార్కెట్ ధరలు: అక్కి ₹2000/క్వింటల్, గోధుమలు ₹2100/క్వింటల్, పట్టి ₹5750/క్వింటల్, టమాటో ₹1000/క్వింటల్। ఈ రోజు ధరలు।",
                'ta': "தற்போதைய சந்தை விலைகள்: அரிசி ₹2000/குவிண்டல், கோதுமை ₹2100/குவிண்டல், பருத்தி ₹5750/குவிண்டல், தக்காளி ₹1000/குவிண்டல்। இன்றைய விலைகள்।",
                'bn': "বর্তমান বাজার দাম: চাল ₹2000/কুইন্টাল, গম ₹2100/কুইন্টাল, তুলা ₹5750/কুইন্টাল, টমেটো ₹1000/কুইন্টাল। আজকের দাম।",
                'mr': "सध्याच्या बाजारभाव: तांदूळ ₹2000/क्विंटल, गहू ₹2100/क्विंटल, कापूस ₹5750/क्विंटल, टोमेटो ₹1000/क्विंटल। आजचे दर।"
            },
            'pest_response': {
                'en': "Pest Control: 1) Identify pest type. 2) Neem oil spray (10ml/liter). 3) Spray morning/evening. 4) Repeat after 7 days. 5) Maintain field hygiene. 6) For severe cases, consult officer.",
                'hi': "कीट नियंत्रण: 1) कीट की पहचान करें। 2) नीम तेल का छिड़काव (10 मिली/लीटर)। 3) सुबह/शाम छिड़कें। 4) 7 दिन बाद दोहराएं। 5) खेत की स्वच्छता बनाए रखें। 6) गंभीर मामलों में अधिकारी से संपर्क करें।",
                'te': "కీటకాల నియంత్రణ: 1) కీటకాల రకం గుర్తించండి। 2) వేప నుణ్ణె స్ప్రే (10మిలీ/లీటర్)। 3) ఉదయం/సాయంత్రం స్ప్రే చేయండి। 4) 7 రోజుల తర్వాత పునరావృతం చేయండి। 5) వెల స్వచ్ఛత నిర్వహించండి। 6) తీవ్రమైన సందర్భాల్లో అధికారిని సంప్రదించండి।",
                'ta': "கீட்டுக் கட்டுப்பாடு: 1) கீட்டு வகையை கண்டறியுங்கள்। 2) வேப்பெண்ணெய் தெளிப்பு (10மிலி/லிட்டர்)। 3) காலை/மாலை தெளிக்கவும்। 4) 7 நாட்களுக்கு பிறகு மீண்டும் செய்யுங்கள்। 5) வயல் சுத்தமாக பராமரிக்கவும்। 6) குறிப்பாக தீவிர நிகழ்வுகளில் அதிகாரியை தொடர்பு கொள்ளவும்।",
                'bn': "কীটপতঙ্গ নিয়ন্ত্রণ: 1) কীটপতঙ্গের ধরন চিহ্নিত করুন। 2) নিম তেলের স্প্রে (10মিলি/লিটার)। 3) সকাল/সন্ধ্যায় স্প্রে করুন। 4) 7 দিন পর পুনরায় করুন। 5) ক্ষেতের স্বচ্ছতা বজায় রাখুন। 6) গুরুতর ক্ষেত্রে কর্মকর্তার সঙ্গে যোগাযোগ করুন।",
                'mr': "कीटक नियंत्रण: 1) कीटकाचा प्रकार ओळखा। 2) कडूनिंबाच्या तेलाची फवारणी (10मिली/लिटर)। 3) सकाळी/संध्याकाळी फवारा। 4) 7 दिवसांनंतर पुन्हा करा। 5) शेताची स्वच्छता ठेवा। 6) गंभीर प्रकरणांमध्ये अधिकार्यांशी संपर्क साधा।"
            },
            'greeting': {
                'en': "Hello! 👋 I'm your FarmaSathi AI helper. Ask me about: Weather, Market prices, Pests, Diseases, Fertilizers, Irrigation, Planting, Harvesting, Soil, Government schemes, or any farming question!",
                'hi': "नमस्ते! 👋 मैं आपका FarmaSathi AI सहायक हूं। मुझसे पूछें: मौसम, बाजार भाव, कीट, रोग, खाद, सिंचाई, बुवाई, कटाई, मिट्टी, सरकारी योजनाएं, या कोई भी खेती संबंधित सवाल!",
                'te': "నమస్కారం! 👋 నేను మీ FarmaSathi AI సహాయిని। నన్ను అడగండి: వాతావరణం, మార్కెట్ ధరలు, కీటకాలు, వ్యాధులు, ఎరవులు, నీరుపాటు, వేసవి, కోత, మణ్ణు, ప్రభుత్వ పథకాలు, లేదా వేసవి సంబంధిత ప్రశ్నలు!",
                'ta': "வணக்கம்! 👋 நான் உங்கள் FarmaSathi AI உதவியாளர்। என்னிடம் கேளுங்கள்: வானிலை, சந்தை விலை, கீட்டுக்கள், நோய்கள், உரம், நீர்பசனம், நடவு, அறுவடை, மண்ண், அரசு திட்டங்கள், அல்லது ஏதாவது விவசாய கேள்விகள்!",
                'bn': "নমস্কার! 👋 আমি আপনার FarmaSathi AI সহায়ক। আমাকে জিজ্ঞাসা করুন: আবহাওয়া, বাজারের দাম, কীটপতঙ্গ, রোগ, সার, সেচ, রোপন, ফসল কাটা, মাটি, সরকারি পরিকল্পনা, বা যেকোন চাষবাদ সংক্রান্ত প্রশ্ন!",
                'mr': "नमस्कार! 👋 मी तुमचा FarmaSathi AI सहाय्यक आहे। मला विचारा: हवामान, बाजार भाव, कीटक, रोग, खते, सिंचन, लागवड, कापणी, माती, शासकीय योजना, किंवा कोणताही शेतीशी संबंधित प्रश्न!"
            },
            'scheme_response': {
                'en': "Government Schemes for Farmers:\n\n1️⃣ PM-KISAN: ₹6000/year direct income support\n2️⃣ Crop Insurance (PMFBY): Protection against crop loss, low premium\n3️⃣ Kisan Credit Card: Easy credit at 4% interest, up to ₹3 lakh\n4️⃣ Soil Health Card: Free soil testing and recommendations\n5️⃣ Equipment Subsidy: 40-50% subsidy on tractors & implements\n6️⃣ MSP (Minimum Support Price): Guaranteed price for 23 crops\n\nVisit your nearest Krishi Vigyan Kendra or Agriculture Department for applications. Check our Subsidies section on the homepage for more details!\n\nView & Apply for Schemes: #subsidies",
                'hi': "किसानों के लिए सरकारी योजनाएं:\n\n1️⃣ PM-KISAN: ₹6000/वर्ष प्रत्यक्ष आय सहायता\n2️⃣ फसल बीमा (PMFBY): फसल नुकसान से सुरक्षा, कम प्रीमियम\n3️⃣ किसान क्रेडिट कार्ड: 4% ब्याज पर आसान ऋण, ₹3 लाख तक\n4️⃣ मृदा स्वास्थ्य कार्ड: मुफ्त मिट्टी परीक्षण\n5️⃣ उपकरण सब्सिडी: ट्रैक्टर और औजारों पर 40-50% सब्सिडी\n6️⃣ MSP (न्यूनतम समर्थन मूल्य): 23 फसलों के लिए गारंटीड मूल्य\n\nआवेदन के लिए निकटतम कृषि विज्ञान केंद्र या कृषि विभाग जाएं। अधिक जानकारी के लिए होमपेज पर सब्सिडी अनुभाग देखें!",
                'te': "రైతులకు ప్రభుత్వ పథకాలు:\n\n1️⃣ PM-KISAN: ₹6000/సంవత్సరం ప్రత్యక్ష ఆదాయ మద్దతు\n2️⃣ పంట బీమా (PMFBY): పంట నష్టం నుండి రక్షణ, తక్కువ ప్రీమియం\n3️⃣ కిసాన్ క్రెడిట్ కార్డ్: 4% వడ్డీతో సులభ రుణం, ₹3 లక్షల వరకు\n4️⃣ నేల ఆరోగ్య కార్డ్: ఉచిత నేల పరీక్ష\n5️⃣ పరికరాల సబ్సిడీ: ట్రాక్టర్లు మరియు పరికరాలపై 40-50% సబ్సిడీ\n6️⃣ MSP (కనీస మద్దతు ధర): 23 పంటలకు హామీ ధర\n\nదరఖాస్తుల కోసం సమీప కృషి విజ్ఞాన కేంద్రం లేదా వ్యవసాయ విభాగాన్ని సందర్శించండి!",
                'ta': "விவசாயிகளுக்கான அரசு திட்டங்கள்:\n\n1️⃣ PM-KISAN: ₹6000/ஆண்டு நேரடி வருமான ஆதரவு\n2️⃣ பயிர் காப்பீடு (PMFBY): பயிர் இழப்பிலிருந்து பாதுகாப்பு, குறைந்த பிரீமியம்\n3️⃣ கிசான் கடன் அட்டை: 4% வட்டியில் எளிய கடன், ₹3 லட்சம் வரை\n4️⃣ மண் ஆரோக்கிய அட்டை: இலவச மண் பரிசோதனை\n5️⃣ உபகரண மானியம்: டிராக்டர்கள் மற்றும் கருவிகளுக்கு 40-50% மானியம்\n6️⃣ MSP (குறைந்தபட்ச ஆதரவு விலை): 23 பயிர்களுக்கு உத்தரவாத விலை\n\nவிண்ணப்பங்களுக்கு அருகிலுள்ள கிருஷி விஞ்ஞான கேந்திரா அல்லது வேளாண்மைத் துறையை பார்வையிடவும்!",
                'bn': "কৃষকদের জন্য সরকারি পরিকল্পনা:\n\n1️⃣ PM-KISAN: ₹6000/বছর প্রত্যক্ষ আয় সহায়তা\n2️⃣ ফসল বীমা (PMFBY): ফসলের ক্ষতি থেকে সুরক্ষা, কম প্রিমিয়াম\n3️⃣ কিষাণ ক্রেডিট কার্ড: 4% সুদে সহজ ঋণ, ₹3 লক্ষ পর্যন্ত\n4️⃣ মাটি স্বাস্থ্য কার্ড: বিনামূল্যে মাটি পরীক্ষা\n5️⃣ যন্ত্রপাতি ভর্তুকি: ট্রাক্টর এবং যন্ত্রপাতিতে 40-50% ভর্তুকি\n6️⃣ MSP (ন্যূনতম সহায়ক মূল্য): 23টি ফসলের জন্য নিশ্চিত মূল্য\n\nআবেদনের জন্য নিকটবর্তী কৃষি বিজ্ঞান কেন্দ্র বা কৃষি বিভাগে যান!",
                'mr': "शेतकर्‍यांसाठी शासकीय योजना:\n\n1️⃣ PM-KISAN: ₹6000/वर्ष थेट उत्पन्न समर्थन\n2️⃣ पीक विमा (PMFBY): पीक नुकसानापासून संरक्षण, कमी प्रीमियम\n3️⃣ किसान क्रेडिट कार्ड: 4% व्याजावर सोपे कर्ज, ₹3 लाख पर्यंत\n4️⃣ माती आरोग्य कार्ड: मोफत माती चाचणी\n5️⃣ उपकरण अनुदान: ट्रॅक्टर आणि अवजारांवर 40-50% अनुदान\n6️⃣ MSP (किमान आधार किंमत): 23 पिकांसाठी हमी किंमत\n\nअर्जासाठी जवळच्या कृषि विज्ञान केंद्र किंवा कृषि विभागाला भेट द्या!"
            },
            // Add more translations for other response types...
            'soil_rice': {
                'en': "Best soil for rice: Clayey loam with good water retention. pH: 5.5-6.5. Soil should retain water well for flooded conditions.",
                'hi': "चावल के लिए सर्वोत्तम मिट्टी: चिकनी दोमट मिट्टी जो पानी अच्छी तरह रोक सके। pH: 5.5-6.5. मिट्टी में जलभराव के लिए पानी रोकने की क्षमता होनी चाहिए।",
                'te': "ధాన్యం కోసం ఉత్తమ మణ్ణు: నీరు ధారణ క్షమత ఉన్న చెంబు లోమ్ మణ్ణు। pH: 5.5-6.5. నీరు మంచి ధారణ చేయగల క్షమత ఉండాలి।",
                'ta': "அரிசிக்கு சிறந்த மண்: நல்ல நீர் தங்கு திறனுடன் கலவை கருந்து மண்। pH: 5.5-6.5. நீர் நிறைந்த நிலைக்கு மண் நல்ல தங்கு திறன் கொண்டிருக்க வேண்டும்।",
                'bn': "চালের জন্য সেরা মাটি: ভাল জল ধারণ ক্ষমতা সহ কেলাসিট দোআঁশ মাটি। pH: 5.5-6.5. মাটি ভালভাবে জল ধরে রাখতে হবে।",
                'mr': "तांदूळासाठी सर्वोत्तम माती: चांगल्या जलधारण क्षमतेसह चिकणी पैकी माती। pH: 5.5-6.5. पाण्याच्या साठ्यासाठी मातीत पाणी टिकवून ठेवण्याची क्षमता असली पाहिजे।"
            },
            'disease_response': {'en': "Plant diseases: Look for spots, wilting, discoloration. Remove infected parts, apply fungicide, improve ventilation.", 'hi': "पौधों की बीमारी: धब्बे, मुरझाना देखें। संक्रमित भाग हटाएं, फफूंदनाशी लगाएं।", 'te': "మొక్కల వ్యాధి: మచ్చలు, వాడిపోవడం చూడండి। సోకిన భాగాలు తొలగించండి।", 'ta': "தாவர நோய்: புள்ளிகள், வாடுதல் பாருங்கள். பாதிக்கப்பட்ட பகுதிகளை அகற்றவும்.", 'bn': "উদ্ভিদ রোগ: দাগ, শুকিয়ে যাওয়া দেখুন। সংক্রমিত অংশ সরান।", 'mr': "वनस्पती रोग: ठिपके, कोमेजणे पहा। संक्रमित भाग काढा।"},
            'fertilizer_response': {'en': "Fertilizer: Apply NPK based on soil test. Basal dose at sowing, top dressing during growth.", 'hi': "उर्वरक: मिट्टी परीक्षण के अनुसार NPK डालें। बुवाई पर बेसल, वृद्धि में टॉप ड्रेसिंग।", 'te': "ఎరువులు: నేల పరీక్ష ఆధారంగా NPK వేయండి। విత్తడంలో బేసల్, పెరుగుదలలో టాప్ డ్రెస్సింగ్.", 'ta': "உரம்: மண் பரிசோதனை அடிப்படையில் NPK இடவும். விதைப்பில் அடிப்படை, வளர்ச்சியில் மேல் உரம்.", 'bn': "সার: মাটি পরীক্ষা অনুযায়ী NPK দিন। বপনে বেসাল, বৃদ্ধিতে টপ ড্রেসিং।", 'mr': "खत: माती चाचणीनुसार NPK घाला। पेरणीत बेसल, वाढीत टॉप ड्रेसिंग।"},
            'irrigation_response': {'en': "Irrigation: Drip saves 40% water. Spray early morning/evening. Check soil moisture 4-6 inches deep.", 'hi': "सिंचाई: ड्रिप 40% पानी बचाता है। सुबह/शाम छिड़काव करें। 4-6 इंच गहरी मिट्टी की नमी जांचें।", 'te': "నీటిపారుదల: డ్రిప్ 40% నీరు ఆదా చేస్తుంది। ఉదయం/సాయంత్రం స్ప్రే చేయండి।", 'ta': "நீர்ப்பாசனம்: சொட்டு நீர் 40% தண்ணீர் சேமிக்கும். காலை/மாலை தெளிக்கவும்.", 'bn': "সেচ: ড্রিপ 40% জল সাশ্রয় করে। সকাল/সন্ধ্যা স্প্রে করুন।", 'mr': "सिंचन: ठिबक 40% पाणी वाचवते। सकाळी/संध्याकाळी फवारा।"},
            'planting_response': {'en': "Planting: Get soil tested, use certified seeds, sow at right time, proper spacing & depth.", 'hi': "बुवाई: मिट्टी परीक्षण कराएं, प्रमाणित बीज उपयोग करें, सही समय पर बोएं।", 'te': "విత్తడం: నేల పరీక్ష చేయించండి, ధృవీకరించిన విత్తనాలు ఉపయోగించండి।", 'ta': "நடவு: மண் பரிசோதனை செய்யவும், சான்றளிக்கப்பட்ட விதைகள் பயன்படுத்தவும்.", 'bn': "রোপণ: মাটি পরীক্ষা করান, প্রত্যয়িত বীজ ব্যবহার করুন।", 'mr': "पेरणी: माती चाचणी करा, प्रमाणित बियाणे वापरा।"},
            'harvest_response': {'en': "Harvesting: Check maturity signs, avoid rain, dry properly (12-14% moisture), store in dry place.", 'hi': "कटाई: परिपक्वता संकेत जांचें, बारिश से बचें, अच्छी तरह सुखाएं।", 'te': "కోత: పరిపక్వత సంకేతాలు తనిఖీ చేయండి, వర్షం నుండి దూరంగా ఉండండి।", 'ta': "அறுவடை: முதிர்வு அறிகுறிகள் சரிபார்க்கவும், மழையை தவிர்க்கவும்.", 'bn': "ফসল কাটা: পরিপক্কতা চিহ্ন পরীক্ষা করুন, বৃষ্টি এড়িয়ে চলুন।", 'mr': "कापणी: परिपक्वता चिन्हे तपासा, पाऊस टाळा।"},
            'soil_general': {'en': "Soil types: Sandy (light), Clayey (heavy), Loam (best). Get pH tested. Add organic matter for improvement.", 'hi': "मिट्टी के प्रकार: रेतीली (हल्की), चिकनी (भारी), दोमट (सर्वोत्तम)। pH जांच कराएं।", 'te': "మట్టి రకాలు: ఇసుక (తేలికైన), బంకమట్టి (భారీ), లోమ్ (ఉత్తమమైన)।", 'ta': "மண் வகைகள்: மணல் (இலகு), களிமண் (கனமான), கலவை (சிறந்த).", 'bn': "মাটির প্রকার: বালি (হালকা), কাদামাটি (ভারী), দোআঁশ (সেরা)।", 'mr': "मातीचे प्रकार: वाळूमय (हलकी), चिकणमाती (जड), दुफळी (उत्तम)।"},
            'soil_wheat': {'en': "Wheat soil: Well-drained loam, pH 6.0-7.5", 'hi': "गेहूं की मिट्टी: सुजल निकासी वाली दोमट, pH 6.0-7.5", 'te': "గోధుమల మట్టి: మంచి పారుదల లోమ్, pH 6.0-7.5", 'ta': "கோதுமை மண்: நல்ல வடிகால் கலவை, pH 6.0-7.5", 'bn': "গমের মাটি: ভাল নিষ্কাশিত দোআঁশ, pH 6.0-7.5", 'mr': "गव्हाची माती: चांगला निचरा असलेली, pH 6.0-7.5"},
            'soil_cotton': {'en': "Cotton soil: Deep black soil (regur), pH 6.5-8.0", 'hi': "कपास की मिट्टी: गहरी काली मिट्टी, pH 6.5-8.0", 'te': "పత్తి మట్టి: లోతైన నల్ల మట్టి, pH 6.5-8.0", 'ta': "பருத்தி மண்: ஆழமான கருப்பு மண், pH 6.5-8.0", 'bn': "তুলার মাটি: গভীর কালো মাটি, pH 6.5-8.0", 'mr': "कापसाची माती: खोल काळी माती, pH 6.5-8.0"},
            'soil_vegetable': {'en': "Vegetable soil: Rich loam with organic matter, pH 6.0-7.0", 'hi': "सब्जी की मिट्टी: जैविक पदार्थ युक्त समृद्ध दोमट, pH 6.0-7.0", 'te': "కూరగాయల మట్టి: సేంద్రియ పదార్థంతో సమృద్ధి లోమ్, pH 6.0-7.0", 'ta': "காய்கறி மண்: கரிமப் பொருள் கொண்ட வளமான கலவை, pH 6.0-7.0", 'bn': "সবজির মাটি: জৈব পদার্থ সমৃদ্ধ দোআঁশ, pH 6.0-7.0", 'mr': "भाजीपाल्याची माती: सेंद्रिय पदार्थ समृद्ध, pH 6.0-7.0"},
            'soil_sugarcane': {'en': "Sugarcane soil: Deep loam, good drainage, pH 6.5-7.5", 'hi': "गन्ने की मिट्टी: गहरी दोमट, अच्छी निकासी, pH 6.5-7.5", 'te': "చెరకు మట్టి: లోతైన లోమ్, మంచి పారుదల, pH 6.5-7.5", 'ta': "கரும்பு மண்: ஆழமான கலவை, நல்ல வடிகால், pH 6.5-7.5", 'bn': "আখের মাটি: গভীর দোআঁশ, ভাল নিষ্কাশন, pH 6.5-7.5", 'mr': "ऊसाची माती: खोल दुफळी, चांगला निचरा, pH 6.5-7.5"},
            'variety_response': {'en': "Crop varieties: Use certified high-yielding varieties suitable for your region. Contact local agriculture office.", 'hi': "फसल किस्में: अपने क्षेत्र के लिए उपयुक्त प्रमाणित उच्च उपज वाली किस्में उपयोग करें।", 'te': "పంట రకాలు: మీ ప్రాంతానికి అనుకూలమైన ధృవీకరించిన అధిక దిగుబడి రకాలు ఉపయోగించండి।", 'ta': "பயிர் வகைகள்: உங்கள் பகுதிக்கு ஏற்ற சான்றளிக்கப்பட்ட அதிக விளைச்சல் வகைகள் பயன்படுத்தவும்.", 'bn': "ফসলের জাত: আপনার অঞ্চলের জন্য উপযুক্ত প্রত্যয়িত উচ্চফলনশীল জাত ব্যবহার করুন।", 'mr': "पिकाच्या जाती: तुमच्या प्रदेशासाठी योग्य प्रमाणित उच्च उत्पन्न जाती वापरा।"},
            'livestock_response': {'en': "Livestock: Ensure proper feeding, vaccination, clean shelter. Contact veterinary officer for health issues.", 'hi': "पशुधन: उचित भोजन, टीकाकरण, स्वच्छ आश्रय सुनिश्चित करें। स्वास्थ्य के लिए पशु चिकित्सक से संपर्क करें।", 'te': "పశువులు: సరైన ఆహారం, టీకాలు, శుభ్రమైన ఆశ్రయం నిర్ధారించండి।", 'ta': "கால்நடை: சரியான உணவு, தடுப்பூசி, சுத்தமான தங்குமிடம் உறுதி செய்யவும்.", 'bn': "পশুপালন: সঠিক খাওয়ানো, টিকা, পরিষ্কার আশ্রয় নিশ্চিত করুন।", 'mr': "पशुधन: योग्य आहार, लसीकरण, स्वच्छ निवारा सुनिश्चित करा।"},
            'thanks_response': {'en': "You're welcome! Happy farming! 🌾", 'hi': "आपका स्वागत है! खुश खेती! 🌾", 'te': "స్వాగతం! సంతోష వ్యవసాయం! 🌾", 'ta': "வரவேற்கிறோம்! மகிழ்ச்சியான விவசாயம்! 🌾", 'bn': "স্বাগতম! সুখী চাষাবাদ! 🌾", 'mr': "स्वागत आहे! आनंदी शेती! 🌾"},
            'organic_farming': {'en': "Organic Farming: Use compost, vermicompost, green manure. Avoid chemical pesticides. Use neem, cow urine spray. Crop rotation important.", 'hi': "जैविक खेती: कम्पोस्ट, वर्मी कम्पोस्ट, हरी खाद का उपयोग करें। रासायनिक कीटनाशकों से बचें।", 'te': "సేంద్రియ వ్యవసాయం: కంపోస్ట్, వర్మీ కంపోస్ట్, పచ్చి ఎరువు వాడండి। రసాయన పురుగుమందులు వద్దు।", 'ta': "இயற்கை விவசாயம்: உரம், மண்புழு உரம், பசுந்தாள் உரம் பயன்படுத்தவும். வேதிப்பொருள் பூச்சிக்கொல்லிகளை தவிர்க்கவும்.", 'bn': "জৈব চাষ: কম্পোস্ট, ভার্মি কম্পোস্ট, সবুজ সার ব্যবহার করুন। রাসায়নিক কীটনাশক এড়িয়ে চলুন।", 'mr': "सेंद्रिय शेती: कंपोस्ट, गांडूळ खत, हिरवळीच्या खताचा वापर करा। रासायनिक कीटकनाशके टाळा।"},
            'crop_rotation': {'en': "Crop Rotation: Rice→Wheat→Pulses. Prevents soil exhaustion, pest buildup. Improves soil fertility naturally.", 'hi': "फसल चक्र: धान→गेहूं→दलहन। मिट्टी की थकान रोकता है। मिट्टी की उर्वरता सुधारता है।", 'te': "పంట మార్పిడి: వరి→గోధుమలు→పప్పుధాన్యాలు। నేల అలసటను నివారిస్తుంది। నేల సారవంతత మెరుగుపరుస్తుంది।", 'ta': "பயிர் சுழற்சி: நெல்→கோதுமை→பருப்பு. மண் தளர்ச்சி தடுக்கும். மண் வளம் இயற்கையாக மேம்படும்.", 'bn': "ফসল আবর্তন: ধান→গম→ডাল। মাটির ক্লান্তি রোধ করে। মাটির উর্বরতা প্রাকৃতিকভাবে উন্নত করে।", 'mr': "पीक आवर्तन: तांदूळ→गहू→डाळ. मातीचा थकवा रोखतो। मातीची सुपीकता वाढवतो।"},
            'seed_treatment': {'en': "Seed Treatment: Soak in water 8-10 hrs. Treat with Trichoderma or carbendazim. Prevents disease, improves germination.", 'hi': "बीज उपचार: 8-10 घंटे पानी में भिगोएं। ट्राइकोडर्मा या कार्बेंडाजिम से उपचार करें।", 'te': "విత్తన చికిత్స: 8-10 గంటలు నీటిలో నానబెట్టండి। ట్రైకోడెర్మా లేదా కార్బెండజిమ్‌తో చికిత్స చేయండి।", 'ta': "விதை சிகிச்சை: 8-10 மணி நீரில் ஊற வைக்கவும். ட்ரைக்கோடெர்மா அல்லது கார்பெண்டசிம் கொண்டு சிகிச்சை.", 'bn': "বীজ চিকিত্সা: 8-10 ঘন্টা জলে ভিজিয়ে রাখুন। ট্রাইকোডার্মা বা কার্বেন্ডাজিম দিয়ে চিকিত্সা করুন।", 'mr': "बियाणे उपचार: 8-10 तास पाण्यात भिजवा. ट्रायकोडर्मा किंवा कार्बेंडाझिमने उपचार करा।"},
            'water_management': {'en': "Water Management: Rainwater harvesting, mulching saves water. Drip best for vegetables. Check soil before watering.", 'hi': "जल प्रबंधन: वर्षा जल संचयन, मल्चिंग पानी बचाती है। सब्जियों के लिए ड्रिप सर्वोत्तम।", 'te': "నీటి నిర్వహణ: వర్షపు నీటి సేకరణ, మల్చింగ్ నీరు ఆదా చేస్తుంది। కూరగాయలకు డ్రిప్ ఉత్తమం।", 'ta': "நீர் மேலாண்மை: மழை நீர் சேமிப்பு, மல்ச்சிங் நீர் சேமிக்கும். காய்கறிகளுக்கு சொட்டு நீர் சிறந்தது.", 'bn': "জল ব্যবস্থাপনা: বৃষ্টির জল সংগ্রহ, মালচিং জল সাশ্রয় করে। সবজির জন্য ড্রিপ সেরা।", 'mr': "पाणी व्यवस्थापन: पावसाचे पाणी साठवा, मल्चिंग पाणी वाचवते. भाजीसाठी ठिबक उत्तम।"},
            'composting': {'en': "Composting: Mix dry+green waste, add water, turn weekly. Ready in 45-60 days. Rich in nutrients, improves soil.", 'hi': "कम्पोस्टिंग: सूखे+हरे कचरे मिलाएं, पानी डालें, साप्ताहिक पलटें। 45-60 दिन में तैयार।", 'te': "కంపోస్టింగ్: పొడి+పచ్చి వ్యర్థాలు కలపండి, నీరు జోడించండి, వారానికోసారి తిప్పండి। 45-60 రోజుల్లో సిద్ధం.", 'ta': "உரம் தயாரிப்பு: உலர்+பசுமை கழிவு கலக்கவும், நீர் சேர்க்கவும், வாரம் திருப்பவும். 45-60 நாட்களில் தயார்.", 'bn': "কম্পোস্টিং: শুকনো+সবুজ বর্জ্য মেশান, জল যোগ করুন, সাপ্তাহিক ঘুরান। 45-60 দিনে তৈরি।", 'mr': "कंपोस्टिंग: कोरडा+हिरवा कचरा मिसळा, पाणी घाला, साप्ताहिक फिरवा। 45-60 दिवसात तयार।"},
            'pest_aphids': {'en': "Aphid Control: Spray neem oil or soap water. Ladybugs eat aphids naturally. Check leaf undersides regularly.", 'hi': "एफिड नियंत्रण: नीम तेल या साबुन पानी छिड़कें। लेडीबग एफिड खाते हैं। पत्तियों के नीचे नियमित जांचें।", 'te': "అఫిడ్ నియంత్రణ: వేప నూనె లేదా సబ్బు నీరు స్ప్రే చేయండి। లేడీబగ్స్ సహజంగా అఫిడ్‌లను తింటాయి।", 'ta': "அஃபிட் கட்டுப்பாடு: வேப்ப எண்ணெய் அல்லது சோப்பு தண்ணீர் தெளிக்கவும். லேடிபக் இயற்கையாக அஃபிட் சாப்பிடும்.", 'bn': "অ্যাফিড নিয়ন্ত্রণ: নিম তেল বা সাবান জল স্প্রে করুন। লেডিবাগ প্রাকৃতিকভাবে অ্যাফিড খায়।", 'mr': "अॅफिड नियंत्रण: कडुलिंबाचे तेल किंवा साबण पाणी फवारा. लेडीबग अॅफिड नैसर्गिकरित्या खातात।"},
            'monsoon_prep': {'en': "Monsoon Preparation: Clean drainage, check bunds. Store seeds early. Repair farm equipment. Plan Kharif crops.", 'hi': "मानसून तैयारी: जल निकासी साफ करें, मेड़ जांचें। बीज पहले से संग्रहीत करें। खरीफ फसल योजना बनाएं।", 'te': "వర్షాకాల తయారీ: డ్రైనేజీ శుభ్రం చేయండి, కట్టలు తనిఖీ చేయండి। విత్తనాలు ముందుగా నిల్వ చేయండి।", 'ta': "பருவமழை தயாரிப்பு: வடிகால் சுத்தம் செய்யவும், கரைகள் சரிபார்க்கவும். விதைகள் முன்கூட்டியே சேமிக்கவும்.", 'bn': "মৌসুমী প্রস্তুতি: নিকাশি পরিষ্কার করুন, বাঁধ পরীক্ষা করুন। বীজ আগে সংরক্ষণ করুন।", 'mr': "पावसाळा तयारी: निचरा स्वच्छ करा, बंधारे तपासा. बियाणे आधी साठवा. खरीप पिकांची योजना करा।"},
            'drought_management': {'en': "Drought Management: Mulch to retain moisture. Drip irrigation. Grow drought-resistant varieties. Rainwater harvesting critical.", 'hi': "सूखा प्रबंधन: नमी बनाए रखने के लिए मल्च करें। ड्रिप सिंचाई। सूखा प्रतिरोधी किस्में उगाएं।", 'te': "కరువు నిర్వహణ: తేమ నిలుపుకోవడానికి మల్చ్ చేయండి। డ్రిప్ నీటిపారుదల। కరువు-నిరోధక రకాలు పండించండి।", 'ta': "வறட்சி மேலாண்மை: ஈரப்பதம் தக்க வைக்க மல்ச் செய்யவும். சொட்டு நீர். வறட்சி-எதிர்ப்பு வகைகள் வளர்க்கவும்.", 'bn': "খরা ব্যবস্থাপনা: আর্দ্রতা ধরে রাখতে মালচ করুন। ড্রিপ সেচ। খরা-প্রতিরোধী জাত জন্মান।", 'mr': "दुष्काळ व्यवस्थापन: ओलावा टिकवण्यासाठी मल्च करा. ठिबक सिंचन. दुष्काळ-प्रतिरोधक जाती पिका."}
        };
        
        // PM-KISAN Scheme Details
        translations['scheme_pmkisan'] = {
            'en': "🌾 **PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)**\n\n💰 **Benefit**: ₹6,000/year in 3 equal installments of ₹2,000 each\n\n✅ **Eligibility**: All landholding farmer families\n\n📝 **Documents Required**: \n• Aadhaar card\n• Land documents\n• Bank account details\n• Mobile number\n\n📱 **How to Apply**: \n1. Visit your nearest bank branch or Common Service Center (CSC)\n2. Fill the application form\n3. Submit required documents\n4. Verification by authorities\n5. Direct benefit transfer to your bank account\n\n🌐 **Official Website**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "🌾 **PM-KISAN (प्रधानमंत्री किसान सम्मान निधि)**\n\n💰 **लाभ**: ₹6,000/वर्ष, तीन समान किस्तों में ₹2,000 प्रत्येक\n\n✅ **पात्रता**: सभी भूमि धारक किसान परिवार\n\n📝 **आवश्यक दस्तावेज**: \n• आधार कार्ड\n• भूमि दस्तावेज\n• बैंक खाता विवरण\n• मोबाइल नंबर\n\n📱 **आवेदन कैसे करें**: \n1. अपने निकटतम बैंक शाखा या सामान्य सेवा केंद्र (सीएससी) पर जाएं\n2. आवेदन पत्र भरें\n3. आवश्यक दस्तावेज प्रस्तुत करें\n4. प्राधिकरण द्वारा सत्यापन\n5. आपके बैंक खाते में प्रत्यक्ष लाभ हस्तांतरण\n\n🌐 **आधिकारिक वेबसाइट**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "🌾 **PM-KISAN (ప్రధాన మంత్రి రైతు సమ్మాన నిధి)**\n\n💰 **ప్రయోజనం**: ₹6,000/సంవత్సరం, 3 సమాన వాయిదాల్లో ₹2,000 చొప్పున\n\n✅ **అర్హత**: అన్ని భూస్వామ్య రైతు కుటుంబాలు\n\n📝 **అవసరమైన పత్రాలు**: \n• ఆధార్ కార్డు\n• భూమి పత్రాలు\n• బ్యాంకు ఖాతా వివరాలు\n• మొబైల్ నంబర్\n\n📱 **దరఖాస్తు ఎలా చేయాలి**: \n1. మీ సమీప బ్యాంకు శాఖ లేదా కామన్ సర్వీస్ సెంటర్ (CSC) కి వెళ్ళండి\n2. దరఖాస్తు ఫారమ్ నింపండి\n3. అవసరమైన పత్రాలను సమర్పించండి\n4. అధికారుల చే ధృవీకరణ\n5. మీ బ్యాంకు ఖాతాకు నేరుగా ప్రయోజనాలు బదిలీ\n\n🌐 **అధికారిక వెబ్‌సైట్**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "🌾 **PM-KISAN (பிரதமர் கிசான் சம்மான் நிதி)**\n\n💰 **பலன்**: ₹6,000/ஆண்டு, 3 சம தவணைகளில் ₹2,000 மொத்தம்\n\n✅ **தகுதி**: அனைத்து நில உரிமை விவசாயி குடும்பங்கள்\n\n📝 **தேவையான ஆவணங்கள்**: \n• ஆதார் அட்டை\n• நில ஆவணங்கள்\n• வங்கி கணக்கு விவரங்கள்\n• மொபைல் எண்\n\n📱 **எவ்வாறு விண்ணப்பிப்பது**: \n1. உங்கள் அருகிலுள்ள வங்கி கிளை அல்லது பொது சேவை மையத்திற்கு (CSC) செல்லவும்\n2. விண்ணப்ப படிவத்தை நிரப்பவும்\n3. தேவையான ஆவணங்களை சமர்ப்பிக்கவும்\n4. அதிகாரிகளால் சரிபார்ப்பு\n5. உங்கள் வங்கி கணக்கிற்கு நேரடி பலன் பரிமாற்றம்\n\n🌐 **அதிகாரபூர்வ இணையத்தளம்**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "🌾 **PM-KISAN (প্রধানমন্ত্রী কৃষক সম্মান নিধি)**\n\n💰 **সুবিধা**: ₹6,000/বছর, 3 সমান কিস্তিতে ₹2,000 করে\n\n✅ **যোগ্যতা**: সমস্ত জমির মালিক কৃষক পরিবার\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• আধার কার্ড\n• জমির দলিল\n• ব্যাংক অ্যাকাউন্ট বিবরণ\n• মোবাইল নম্বর\n\n📱 **কীভাবে আবেদন করবেন**: \n1. আপনার কাছাকাছি ব্যাংক শাখা বা কমন সার্ভিস সেন্টারে (CSC) যান\n2. আবেদন ফর্ম পূরণ করুন\n3. প্রয়োজনীয় নথিপত্র জমা দিন\n4. কর্তৃপক্ষের যাচাইকরণ\n5. আপনার ব্যাংক অ্যাকাউন্টে সরাসরি সুবিধা স্থানান্তর\n\n🌐 **অফিসিয়াল ওয়েবসাইট**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "🌾 **PM-KISAN (प्रधानमंत्री किसान सम्मान निधी)**\n\n💰 **फायदा**: ₹6,000/वर्ष, 3 समान हप्त्यांमध्ये ₹2,000 प्रत्येक\n\n✅ **पात्रता**: सर्व जमिनीचे मालक शेतकरी कुटुंबे\n\n📝 **आवश्यक कागदपत्रे**: \n• आधार कार्ड\n• जमीनीचे कागदपत्रे\n• बँक खाते तपशील\n• मोबाईल नंबर\n\n📱 **कसे अर्ज करावा**: \n1. तुमच्या जवळच्या बँक शाखा किंवा कॉमन सर्व्हिस सेंटर (CSC) ला भेट द्या\n2. अर्ज फॉरम भरा\n3. आवश्यक कागदपत्रे सादर करा\n4. अधिकार्यांद्वारे सत्यापन\n5. तुमच्या बँक खात्यात थेट फायदा हस्तांतरण\n\n🌐 **अधिकृत संकेतस्थळ**: [pmkisan.gov.in](https://pmkisan.gov.in)\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        // PMFBY Scheme Details
        translations['scheme_pmfby'] = {
            'en': "🌾 **PMFBY (Pradhan Mantri Fasal Bima Yojana)**\n\n🛡️ **Protection**: Insurance coverage against crop loss due to natural calamities, pests, and diseases\n\n💰 **Premium Rates**: \n• Kharif crops: 2%\n• Rabi crops: 1.5%\n• Annual commercial/horticultural crops: 5%\n\n✅ **Benefits**: \n• Low premium rates\n• Quick claim settlement\n• Protection against yield loss\n• Coverage for post-harvest losses\n\n📝 **Documents Required**: \n• Farmer ID\n• Land records\n• Bank account details\n• Mobile number\n\n📱 **How to Apply**: \n1. Contact your insurance company or bank\n2. Fill the proposal form\n3. Submit required documents\n4. Crop cutting experiments conducted\n5. Claim settlement after verification\n\n🌐 **Official Website**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "🌾 **PMFBY (प्रधानमंत्री फसल बीमा योजना)**\n\n🛡️ **सुरक्षा**: प्राकृतिक आपदाओं, कीटों और रोगों के कारण फसल के नुकसान के खिलाफ बीमा कवरेज\n\n💰 **प्रीमियम दरें**: \n• खरीफ फसलें: 2%\n• रबी फसलें: 1.5%\n• वार्षिक वाणिज्यिक/बागवानी फसलें: 5%\n\n✅ **लाभ**: \n• कम प्रीमियम दरें\n• त्वरित दावा निपटान\n• उपज नुकसान के खिलाफ सुरक्षा\n• कटाई के बाद के नुकसान के लिए कवरेज\n\n📝 **आवश्यक दस्तावेज**: \n• किसान आईडी\n• भूमि रिकॉर्ड\n• बैंक खाता विवरण\n• मोबाइल नंबर\n\n📱 **आवेदन कैसे करें**: \n1. अपनी बीमा कंपनी या बैंक से संपर्क करें\n2. प्रस्ताव पत्र भरें\n3. आवश्यक दस्तावेज प्रस्तुत करें\n4. फसल काटने के प्रयोग किए जाते हैं\n5. सत्यापन के बाद दावा निपटान\n\n🌐 **आधिकारिक वेबसाइट**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "🌾 **PMFBY (ప్రధాన మంత్రి పంట బీమా పథకం)**\n\n🛡️ **రక్షణ**: సహజ వైపత్తులు, పురుగులు మరియు వ్యాధుల వల్ల పంట నష్టానికి బీమా కవర్\n\n💰 **ప్రీమియం రేట్లు**: \n• ఖరీఫ్ పంటలు: 2%\n• రబీ పంటలు: 1.5%\n• సంవత్సరపు వాణిజ్య/తోటకృషి పంటలు: 5%\n\n✅ **ప్రయోజనాలు**: \n• తక్కువ ప్రీమియం రేట్లు\n• వేగవంతమైన దావా పరిష్కారం\n• దిగుబడి నష్టానికి రక్షణ\n• కోత తర్వాత నష్టాల కోసం కవర్\n\n📝 **అవసరమైన పత్రాలు**: \n• రైతు ID\n• భూమి రికార్డులు\n• బ్యాంకు ఖాతా వివరాలు\n• మొబైల్ నంబర్\n\n📱 **దరఖాస్తు ఎలా చేయాలి**: \n1. మీ బీమా కంపెనీ లేదా బ్యాంకుతో సంప్రదించండి\n2. ప్రస్తావన ఫారమ్ నింపండి\n3. అవసరమైన పత్రాలను సమర్పించండి\n4. పంట కట్టింగ్ ప్రయోగాలు నిర్వహించబడతాయి\n5. ధృవీకరణ తర్వాత దావా పరిష్కారం\n\n🌐 **అధికారిక వెబ్‌సైట్**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "🌾 **PMFBY (பிரதமர் பயிர் காப்பீடு திட்டம்)**\n\n🛡️ **பாதுகாப்பு**: இயற்கை இடர்ச்சிகள், பூச்சிகள் மற்றும் நோய்கள் காரணமாக பயிர் இழப்புக்கு காப்பீடு\n\n💰 **பிரீமியம் விகிதங்கள்**: \n• கார் பயிர்கள்: 2%\n• வசந்த பயிர்கள்: 1.5%\n• ஆண்டு வணிஜ தோட்டக்கலை பயிர்கள்: 5%\n\n✅ **பலன்கள்**: \n• குறைந்த பிரீமியம் விகிதங்கள்\n• விரைவான உத்தரவாத தீர்ப்பு\n• விளைச்சல் இழப்புக்கு பாதுகாப்பு\n• அறுவடைக்கு பிறகு இழப்புகளுக்கு கவரேஜ்\n\n📝 **தேவையான ஆவணங்கள்**: \n• விவசாயி ID\n• நில ரெகிஸ்டர்கள்\n• வங்கி கணக்கு விவரங்கள்\n• மொபைல் எண்\n\n📱 **எவ்வாறு விண்ணப்பிப்பது**: \n1. உங்கள் காப்பீட்டு நிறுவனம் அல்லது வங்கியை தொடர்பு கொள்ளவும்\n2. முன்வைப்பு படிவத்தை நிரப்பவும்\n3. தேவையான ஆவணங்களை சமர்ப்பிக்கவும்\n4. பயிர் வெட்டும் சோதனைகள் மேற்கொள்ளப்படுகின்றன\n5. சரிபார்ப்புக்கு பிறகு உத்தரவாத தீர்ப்பு\n\n🌐 **அதிகாரபூர்வ இணையத்தளம்**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "🌾 **PMFBY (প্রধানমন্ত্রী ফসল বীমা যোজনা)**\n\n🛡️ **সুরক্ষা**: প্রাকৃতিক দুর্যোগ, পোকা এবং রোগের কারণে ফসলের ক্ষতির বীমা কভারেজ\n\n💰 **প্রিমিয়াম হার**: \n• খরিফ ফসল: 2%\n• রবি ফসল: 1.5%\n• বার্ষিক বাণিজ্যিক/উদ্যান ফসল: 5%\n\n✅ **সুবিধা**: \n• কম প্রিমিয়াম হার\n• দ্রুত দাবি নিষ্পত্তি\n• ফলন ক্ষতির বিরুদ্ধে সুরক্ষা\n• কাটা হওয়ার পরের ক্ষতির জন্য কভারেজ\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• কৃষক ID\n• জমির রেকর্ড\n• ব্যাংক অ্যাকাউন্ট বিবরণ\n• মোবাইল নম্বর\n\n📱 **কীভাবে আবেদন করবেন**: \n1. আপনার বীমা কোম্পানি বা ব্যাংকের সাথে যোগাযোগ করুন\n2. প্রস্তাব ফর্ম পূরণ করুন\n3. প্রয়োজনীয় নথিপত্র জমা দিন\n4. ফসল কাটা পরীক্ষা পরিচালিত হয়\n5. যাচাইকরণের পর দাবি নিষ্পত্তি\n\n🌐 **অফিসিয়াল ওয়েবসাইট**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "🌾 **PMFBY (प्रधानमंत्री फसल विमा योजना)**\n\n🛡️ **संरक्षण**: नैसर्गिक आपत्ती, कीटक आणि रोग यांमुळे झालेल्या पीक नुकसानावर विमा कव्हरेज\n\n💰 **प्रीमियम दर**: \n• खरीप पीक: 2%\n• रब्बी पीक: 1.5%\n• वार्षिक व्यावसायिक/बागवानी पीक: 5%\n\n✅ **फायदे**: \n• कमी प्रीमियम दर\n• त्वरित दावा निपटारा\n• उत्पादन नुकसानावर संरक्षण\n• कापणीनंतरच्या नुकसानासाठी कव्हरेज\n\n📝 **आवश्यक कागदपत्रे**: \n• शेतकरी ID\n• जमिनीचे रेकॉर्ड\n• बँक खाते तपशील\n• मोबाईल नंबर\n\n📱 **कसे अर्ज करावा**: \n1. तुमच्या विमा कंपनी किंवा बँकशी संपर्क साधा\n2. प्रस्ताव फॉरम भरा\n3. आवश्यक कागदपत्रे सादर करा\n4. पीक कापणी प्रयोग घेतले जातात\n5. सत्यापनानंतर दावा निपटारा\n\n🌐 **अधिकृत संकेतस्थळ**: [pmfby.gov.in](https://pmfby.gov.in)\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        // Kisan Credit Card (KCC) Scheme Details
        translations['scheme_kcc'] = {
            'en': "💳 **Kisan Credit Card (KCC)**\n\n💰 **Credit Facility**: Flexible and timely credit for farmers\n\n📊 **Interest Rate**: 4% per annum\n\n上限 **Credit Limit**: Up to ₹3 lakh\n\n✅ **Benefits**: \n• Flexible repayment options\n• Personal accident insurance cover of ₹2 lakh\n• No processing fees\n• Multi-purpose credit for cultivation and other needs\n\n📝 **Documents Required**: \n• Aadhaar card\n• Land documents\n• Bank account details\n• Passport size photos\n\n📱 **How to Apply**: \n1. Apply at any bank branch\n2. Submit required documents\n3. Assessment of credit requirement\n4. Sanction of credit limit\n5. Issuance of KCC\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "💳 **किसान क्रेडिट कार्ड (KCC)**\n\n💰 **ऋण सुविधा**: किसानों के लिए लचीला और समय पर ऋण\n\n📊 **ब्याज दर**: 4% प्रति वर्ष\n\n上限 **ऋण सीमा**: ₹3 लाख तक\n\n✅ **लाभ**: \n• लचीला पुनर्भुगतान विकल्प\n• ₹2 लाख का व्यक्तिगत दुर्घटना बीमा कवर\n• कोई प्रसंस्करण शुल्क नहीं\n• खेती और अन्य आवश्यकताओं के लिए बहुउद्देशीय ऋण\n\n📝 **आवश्यक दस्तावेज**: \n• आधार कार्ड\n• भूमि दस्तावेज\n• बैंक खाता विवरण\n• पासपोर्ट आकार की तस्वीरें\n\n📱 **आवेदन कैसे करें**: \n1. किसी भी बैंक शाखा में आवेदन करें\n2. आवश्यक दस्तावेज प्रस्तुत करें\n3. ऋण आवश्यकता का मूल्यांकन\n4. ऋण सीमा की मंजूरी\n5. KCC का जारी\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "💳 **కిసాన్ క్రెడిట్ కార్డ్ (KCC)**\n\n💰 **క్రెడిట్ సదుపాయం**: రైతుల కోసం సౌకర్యంగా మరియు సమయానికి క్రెడిట్\n\n📊 **వడ్డీ రేటు**: 4% సంవత్సరానికి\n\n上限 **క్రెడిట్ పరిమితి**: ₹3 లక్షల వరకు\n\n✅ **ప్రయోజనాలు**: \n• సౌకర్యంగా రీపేమెంట్ ఎంపికలు\n• ₹2 లక్షల వ్యక్తిగత ప్రమాద బీమా కవర్\n• ప్రాసెసింగ్ ఫీజు లేదు\n• సాగు మరియు ఇతర అవసరాల కోసం బహుళ-ఉద్దేశ్య క్రెడిట్\n\n📝 **అవసరమైన పత్రాలు**: \n• ఆధార్ కార్డు\n• భూమి పత్రాలు\n• బ్యాంకు ఖాతా వివరాలు\n• పాస్‌పోర్ట్ పరిమాణంలో ఫొటోలు\n\n📱 **దరఖాస్తు ఎలా చేయాలి**: \n1. ఏ బ్యాంకు శాఖలో దరఖాస్తు చేయండి\n2. అవసరమైన పత్రాలను సమర్పించండి\n3. క్రెడిట్ అవసరం యొక్క అంచనా\n4. క్రెడిట్ పరిమితి మంజూరు\n5. KCC జారీ\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "💳 **கிசான் கடன் அட்டை (KCC)**\n\n💰 **கடன் வசதி**: விவசாயிகளுக்கு நெகிழ்வான மற்றும் நேரம் தாமதமின்றி கடன்\n\n📊 **வட்டி விகிதம்**: 4% ஆண்டுக்கு\n\n上限 **கடன் வரம்பு**: ₹3 லட்சம் வரை\n\n✅ **பலன்கள்**: \n• நெகிழ்வான திருப்பிச் செலுத்தும் விருப்பங்கள்\n• ₹2 லட்சம் தனிப்பட்ட விபத்து காப்பீடு கவர்\n• செயலாக்க கட்டணம் இல்லை\n• பயிர்ச்செயல் மற்றும் பிற தேவைகளுக்கான பல நோக்கு கடன்\n\n📝 **தேவையான ஆவணங்கள்**: \n• ஆதார் அட்டை\n• நில ஆவணங்கள்\n• வங்கி கணக்கு விவரங்கள்\n• பாசுபோர்ட் அளவு புகைப்படங்கள்\n\n📱 **எவ்வாறு விண்ணப்பிப்பது**: \n1. எந்த வங்கி கிளையிலும் விண்ணப்பிக்கவும்\n2. தேவையான ஆவணங்களை சமர்ப்பிக்கவும்\n3. கடன் தேவையின் மதிப்பீடு\n4. கடன் வரம்பின் அங்கீகாரம்\n5. KCC வழங்கப்படுதல்\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "💳 **কিষাণ ক্রেডিট কার্ড (KCC)**\n\n💰 **ক্রেডিট সুবিধা**: কৃষকদের জন্য নমনীয় এবং সময়মতো ক্রেডিট\n\n📊 **সুদের হার**: 4% প্রতি বছর\n\n上限 **ক্রেডিট সীমা**: ₹3 লক্ষ পর্যন্ত\n\n✅ **সুবিধা**: \n• নমনীয় পরিশোধের বিকল্প\n• ₹2 লক্ষ ব্যক্তিগত দুর্ঘটনা বীমা কভার\n• কোনও প্রসেসিং ফি নেই\n• চাষাবাদ এবং অন্যান্য প্রয়োজনীয়তার জন্য বহু-উদ্দেশ্য ক্রেডিট\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• আধার কার্ড\n• জমির দলিল\n• ব্যাংক অ্যাকাউন্ট বিবরণ\n• পাসপোর্ট আকারের ছবি\n\n📱 **কীভাবে আবেদন করবেন**: \n1. যেকোনও ব্যাংক শাখায় আবেদন করুন\n2. প্রয়োজনীয় নথিপত্র জমা দিন\n3. ক্রেডিট প্রয়োজনীয়তার মূল্যায়ন\n4. ক্রেডিট সীমার অনুমোদন\n5. KCC ইস্যু\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "💳 **किसान क्रेडिट कार्ड (KCC)**\n\n💰 **क्रेडिट सुविधा**: शेतकर्‍यांसाठी लवचिक आणि वेळेवर क्रेडिट\n\n📊 **व्याज दर**: 4% दरवर्षी\n\n上限 **क्रेडिट मर्यादा**: ₹3 लाख पर्यंत\n\n✅ **फायदे**: \n• लवचिक परतफेड विकल्प\n• ₹2 लाख वैयक्तिक अपघात बीमा कव्हर\n• काही प्रक्रिया शुल्क नाही\n• शेती आणि इतर गरजांसाठी बहुउद्देशीय क्रेडिट\n\n📝 **आवश्यक कागदपत्रे**: \n• आधार कार्ड\n• जमीनीचे कागदपत्रे\n• बँक खाते तपशील\n• पासपोर्ट आकाराचे फोटो\n\n📱 **कसे अर्ज करावा**: \n1. कोणत्याही बँक शाखेत अर्ज करा\n2. आवश्यक कागदपत्रे सादर करा\n3. क्रेडिट गरजेचे मूल्यांकन\n4. क्रेडिट मर्यादेची मंजूरी\n5. KCC जारी\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        // Soil Health Card Scheme Details
        translations['scheme_soilcard'] = {
            'en': "🌱 **Soil Health Card**\n\n📋 **Purpose**: Provides information on nutrient status of soil and fertilizer recommendations\n\n🆓 **Cost**: Free of cost\n\n✅ **Benefits**: \n• Free soil testing\n• Crop-specific fertilizer recommendations\n• Nutrient management advice\n• Soil improvement suggestions\n\n📝 **Documents Required**: \n• Land details\n• Farmer ID\n\n📱 **How to Apply**: \n1. Soil samples collected by authorities\n2. Laboratory testing\n3. Generation of Soil Health Card\n4. Distribution to farmers\n5. Recommendations for nutrient application\n\n🌐 **Official Website**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "🌱 **मृदा स्वास्थ्य कार्ड**\n\n📋 **उद्देश्य**: मिट्टी की पोषक तत्व स्थिति और उर्वरक अनुशंसाओं की जानकारी प्रदान करता है\n\n🆓 **लागत**: मुफ्त\n\n✅ **लाभ**: \n• मुफ्त मिट्टी परीक्षण\n• फसल-विशिष्ट उर्वरक अनुशंसाएं\n• पोषक तत्व प्रबंधन सलाह\n• मिट्टी सुधार सुझाव\n\n📝 **आवश्यक दस्तावेज**: \n• भूमि विवरण\n• किसान आईडी\n\n📱 **आवेदन कैसे करें**: \n1. प्राधिकरण द्वारा मिट्टी के नमूने एकत्रित\n2. प्रयोगशाला परीक्षण\n3. मृदा स्वास्थ्य कार्ड का उत्पादन\n4. किसानों को वितरण\n5. पोषक तत्व आवेदन के लिए अनुशंसाएं\n\n🌐 **आधिकारिक वेबसाइट**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "🌱 **నేల ఆరోగ్య కార్డ్**\n\n📋 **ఉద్దేశ్యం**: నేల యొక్క పోషకాల స్థితి మరియు ఎరువుల సిఫార్సుల పై సమాచారం అందిస్తుంది\n\n🆓 **ఖర్చు**: ఉచితం\n\n✅ **ప్రయోజనాలు**: \n• ఉచిత నేల పరీక్ష\n• పంట-నిర్దిష్ట ఎరువుల సిఫార్సులు\n• పోషకాల నిర్వహణ సలహా\n• నేల మెరుగుదల సూచనలు\n\n📝 **అవసరమైన పత్రాలు**: \n• భూమి వివరాలు\n• రైతు ID\n\n📱 **దరఖాస్తు ఎలా చేయాలి**: \n1. అధికారుల చే నేల నమూనాలు సేకరించబడతాయి\n2. లాబొరేటరీ పరీక్ష\n3. నేల ఆరోగ్య కార్డ్ ఉత్పత్తి\n4. రైతులకు పంపిణీ\n5. పోషకాల వర్తనకు సిఫార్సులు\n\n🌐 **అధికారిక వెబ్‌సైట్**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "🌱 **மண் ஆரோக்கிய அட்டை**\n\n📋 **நோக்கம்**: மண்ணின் ஊட்டச்சத்து நிலை மற்றும் உரச்சத்து பரிந்துரைகள் குறித்த தகவலை வழங்குகிறது\n\n🆓 **செலவு**: இலவசம்\n\n✅ **பலன்கள்**: \n• இலவச மண் பரிசோதனை\n• பயிர்-குறிப்பிட்ட உரச்சத்து பரிந்துரைகள்\n• ஊட்டச்சத்து மேலாண்மை ஆலோசனை\n• மண் மேம்பாடு பரிந்துரைகள்\n\n📝 **தேவையான ஆவணங்கள்**: \n• நில விவரங்கள்\n• விவசாயி ID\n\n📱 **எவ்வாறு விண்ணப்பிப்பது**: \n1. அதிகாரிகளால் மண் மாதிரிகள் சேகரிக்கப்படுகின்றன\n2. ஆய்வக பரிசோதனை\n3. மண் ஆரோக்கிய அட்டை உருவாக்கம்\n4. விவசாயிகளுக்கு விநியோகம்\n5. ஊட்டச்சத்து பயன்பாட்டிற்கான பரிந்துரைகள்\n\n🌐 **அதிகாரபூர்வ இணையத்தளம்**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "🌱 **মাটি স্বাস্থ্য কার্ড**\n\n📋 **উদ্দেশ্য**: মাটির পুষ্টির অবস্থা এবং সার সুপারিশ সম্পর্কে তথ্য প্রদান করে\n\n🆓 **খরচ**: বিনামূল্যে\n\n✅ **সুবিধা**: \n• বিনামূল্যে মাটি পরীক্ষা\n• ফসল-নির্দিষ্ট সার সুপারিশ\n• পুষ্টি পরিচালনা পরামর্শ\n• মাটি উন্নয়ন পরামর্শ\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• জমির বিবরণ\n• কৃষক ID\n\n📱 **কীভাবে আবেদন করবেন**: \n1. কর্তৃপক্ষ দ্বারা মাটির নমুনা সংগ্রহ\n2. ল্যাবরেটরি পরীক্ষা\n3. মাটি স্বাস্থ্য কার্ড তৈরি\n4. কৃষকদের মধ্যে বিতরণ\n5. পুষ্টি প্রয়োগের জন্য সুপারিশ\n\n🌐 **অফিসিয়াল ওয়েবসাইট**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "🌱 **माती आरोग्य कार्ड**\n\n📋 **उद्देश**: मातीच्या पोषक तत्वांची स्थिती आणि खतांच्या शिफारसींविषयी माहिती प्रदान करणे\n\n🆓 **खर्च**: विनामूल्य\n\n✅ **फायदे**: \n• विनामूल्य माती चाचणी\n• पिक-निर्दिष्ट खत शिफारसी\n• पोषक तत्व व्यवस्थापन सल्ला\n• माती सुधारणा सूचना\n\n📝 **आवश्यक कागदपत्रे**: \n• जमिनीचे तपशील\n• शेतकरी ID\n\n📱 **कसे अर्ज करावा**: \n1. अधिकार्यांद्वारे मातीचे नमुने गोळा केले जातात\n2. प्रयोगशाळा चाचणी\n3. माती आरोग्य कार्ड तयार करणे\n4. शेतकऱ्यांना वितरण\n5. पोषक तत्व वापरासाठी शिफारसी\n\n🌐 **अधिकृत संकेतस्थळ**: [soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        // Equipment Subsidy Scheme Details
        translations['scheme_subsidy'] = {
            'en': "🚜 **Farm Equipment Subsidy**\n\n💰 **Subsidy Rates**: \n• Tractors: 40-50%\n• Implements: 25-40%\n• Irrigation equipment: 20-25%\n\n✅ **Benefits**: \n• Reduced cost of agricultural equipment\n• Improved farm productivity\n• Modernization of farming practices\n• Enhanced income for farmers\n\n📝 **Documents Required**: \n• Aadhaar card\n• Land documents\n• Bank account details\n• Quotation from dealer\n\n📱 **How to Apply**: \n1. Select equipment and dealer\n2. Apply to Agriculture Department\n3. Submit required documents\n4. Verification by officials\n5. Subsidy disbursal after purchase\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "🚜 **कृषि उपकरण सब्सिडी**\n\n💰 **सब्सिडी दर**: \n• ट्रैक्टर: 40-50%\n• औजार: 25-40%\n• सिंचाई उपकरण: 20-25%\n\n✅ **लाभ**: \n• कृषि उपकरणों की लागत कम\n• खेती की उत्पादकता में सुधार\n• खेती प्रथाओं का आधुनिकरण\n• किसानों के लिए आय में वृद्धि\n\n📝 **आवश्यक दस्तावेज**: \n• आधार कार्ड\n• भूमि दस्तावेज\n• बैंक खाता विवरण\n• डीलर से उद्धरण\n\n📱 **आवेदन कैसे करें**: \n1. उपकरण और डीलर का चयन करें\n2. कृषि विभाग में आवेदन करें\n3. आवश्यक दस्तावेज प्रस्तुत करें\n4. अधिकारियों द्वारा सत्यापन\n5. खरीदारी के बाद सब्सिडी वितरण\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "🚜 **పంట పరికరాల సబ్సిడీ**\n\n💰 **సబ్సిడీ రేట్లు**: \n• ట్రాక్టర్లు: 40-50%\n• పరికరాలు: 25-40%\n• నీటిపారుదల పరికరాలు: 20-25%\n\n✅ **ప్రయోజనాలు**: \n• వ్యవసాయ పరికరాల ఖర్చు తగ్గింపు\n• పంట ఉత్పత్తి మెరుగుదల\n• వ్యవసాయ పద్ధతుల ఆధునీకరణ\n• రైతుల కోసం ఆదాయం పెంపు\n\n📝 **అవసరమైన పత్రాలు**: \n• ఆధార్ కార్డు\n• భూమి పత్రాలు\n• బ్యాంకు ఖాతా వివరాలు\n• డీలర్ నుండి కోట్\n\n📱 **దరఖాస్తు ఎలా చేయాలి**: \n1. పరికరాలు మరియు డీలర్ ఎంచుకోండి\n2. వ్యవసాయ విభాగానికి దరఖాస్తు చేయండి\n3. అవసరమైన పత్రాలను సమర్పించండి\n4. అధికారుల చే ధృవీకరణ\n5. కొనుగోలు తర్వాత సబ్సిడీ పంపిణీ\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "🚜 **விவசாய உபகரண மானியம்**\n\n💰 **மானிய விகிதங்கள்**: \n• டிராக்டர்கள்: 40-50%\n• கருவிகள்: 25-40%\n• நீர்ப்பாசன உபகரணங்கள்: 20-25%\n\n✅ **பலன்கள்**: \n• விவசாய உபகரணங்களின் செலவு குறைப்பு\n• பயிர்ச்செயல் உற்பத்தித் திறன் மேம்பாடு\n• விவசாய நடைமுறைகள் நவீனமயமாக்கம்\n• விவசாயிகளுக்கான வருமானம் அதிகரிப்பு\n\n📝 **தேவையான ஆவணங்கள்**: \n• ஆதார் அட்டை\n• நில ஆவணங்கள்\n• வங்கி கணக்கு விவரங்கள்\n• விற்பனையாளரிடமிருந்து கோட்\n\n📱 **எவ்வாறு விண்ணப்பிப்பது**: \n1. உபகரணங்கள் மற்றும் விற்பனையாளரைத் தேர்ந்தெடுக்கவும்\n2. வேளாண்மைத் துறைக்கு விண்ணப்பிக்கவும்\n3. தேவையான ஆவணங்களை சமர்ப்பிக்கவும்\n4. அதிகாரிகளால் சரிபார்ப்பு\n5. கொள்முதலுக்குப் பிறகு மானியம் வழங்கப்படுதல்\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "🚜 **কৃষি যন্ত্রপাতি ভর্তুকি**\n\n💰 **ভর্তুকি হার**: \n• ট্রাক্টর: 40-50%\n• যন্ত্রপাতি: 25-40%\n• সেচ যন্ত্রপাতি: 20-25%\n\n✅ **সুবিধা**: \n• কৃষি যন্ত্রপাতির খরচ হ্রাস\n• ফসল উৎপাদন উন্নতি\n• কৃষি পদ্ধতি আধুনিকায়ন\n• কৃষকদের জন্য আয় বৃদ্ধি\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• আধার কার্ড\n• জমির দলিল\n• ব্যাংক অ্যাকাউন্ট বিবরণ\n• ডিলার থেকে উদ্ধৃতি\n\n📱 **কীভাবে আবেদন করবেন**: \n1. যন্ত্রপাতি এবং ডিলার নির্বাচন করুন\n2. কৃষি বিভাগে আবেদন করুন\n3. প্রয়োজনীয় নথিপত্র জমা দিন\n4. কর্মকর্তাদের দ্বারা যাচাইকরণ\n5. ক্রয়ের পর ভর্তুকি বিতরণ\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "🚜 **शेतीच्या उपकरणांसाठी अनुदान**\n\n💰 **अनुदान दर**: \n• ट्रॅक्टर: 40-50%\n• अवजार: 25-40%\n• सिंचन उपकरणे: 20-25%\n\n✅ **फायदे**: \n• शेतीच्या उपकरणांचा खर्च कमी\n• शेती उत्पादकतेत सुधारणा\n• शेती पद्धती आधुनिक\n• शेतकऱ्यांसाठी उत्पन्न वाढ\n\n📝 **आवश्यक कागदपत्रे**: \n• आधार कार्ड\n• जमीनीचे कागदपत्रे\n• बँक खाते तपशील\n• व्यापाऱ्याकडून कोट\n\n📱 **कसे अर्ज करावा**: \n1. उपकरणे आणि व्यापारी निवडा\n2. कृषी विभागात अर्ज करा\n3. आवश्यक कागदपत्रे सादर करा\n4. अधिकार्यांद्वारे सत्यापन\n5. खरेदीनंतर अनुदान वितरण\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        // MSP (Minimum Support Price) Scheme Details
        translations['scheme_msp'] = {
            'en': "⚖️ **MSP (Minimum Support Price)**\n\n📋 **Purpose**: Guaranteed minimum price for notified agricultural crops\n\n📊 **Coverage**: 23 crops including cereals, pulses, oilseeds, and cotton\n\n✅ **Benefits**: \n• Price security for farmers\n• Protection against price crash\n• Encourages crop diversification\n• Ensures fair returns on investment\n\n📝 **Documents Required**: \n• Production details\n• Storage receipts (if applicable)\n\n📱 **How to Sell**: \n1. Grow notified crops\n2. Bring produce to government procurement centers\n3. Sell at MSP rates\n4. Payment through bank transfer\n\n🌐 **Official Website**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[View & Apply for Schemes](#subsidies)",
            'hi': "⚖️ **MSP (न्यूनतम समर्थन मूल्य)**\n\n📋 **उद्देश्य**: घोषित कृषि फसलों के लिए गारंटीशुदा न्यूनतम मूल्य\n\n📊 **कवरेज**: 23 फसलें जिनमें अनाज, दालें, तिलहन और कपास शामिल हैं\n\n✅ **लाभ**: \n• किसानों के लिए मूल्य सुरक्षा\n• मूल्य गिरावट के खिलाफ सुरक्षा\n• फसल विविधता को प्रोत्साहित करता है\n• निवेश पर उचित रिटर्न सुनिश्चित करता है\n\n📝 **आवश्यक दस्तावेज**: \n• उत्पादन विवरण\n• भंडारण रसीदें (यदि लागू हो)\n\n📱 **कैसे बेचें**: \n1. घोषित फसलें उगाएं\n2. उत्पादन को सरकारी खरीद केंद्रों पर लाएं\n3. MSP दरों पर बेचें\n4. बैंक हस्तांतरण के माध्यम से भुगतान\n\n🌐 **आधिकारिक वेबसाइट**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[योजनाओं को देखें और आवेदन करें](#subsidies)",
            'te': "⚖️ **MSP (కనీస మద్దతు ధర)**\n\n📋 **ఉద్దేశ్యం**: ప్రకటించబడిన వ్యవసాయ పంటలకు హామీ కనీస ధర\n\n📊 **కవర్**: 23 పంటలు ధాన్యాలు, పప్పుధాన్యాలు, నూనె విత్తనాలు మరియు పట్టి కలిగి\n\n✅ **ప్రయోజనాలు**: \n• రైతుల కోసం ధర భద్రత\n• ధర కుప్పకు రక్షణ\n• పంట వైవిధ్యాన్ని ప్రోత్సహిస్తుంది\n• పెట్టుబడిపై న్యాయమైన రిటర్న్ ఖాయం చేస్తుంది\n\n📝 **అవసరమైన పత్రాలు**: \n• ఉత్పత్తి వివరాలు\n• నిల్వ రసీదులు (అప్లికబుల్ అయితే)\n\n📱 **ఎలా అమ్మడం**: \n1. ప్రకటించబడిన పంటలు పండించండి\n2. ఉత్పత్తిని ప్రభుత్వ కొనుగోలు కేంద్రాలకు తీసుకురావడం\n3. MSP రేట్లలో అమ్మడం\n4. బ్యాంకు బదిలీ ద్వారా చెల్లింపు\n\n🌐 **అధికారిక వెబ్‌సైట్**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[పథకాలను వీక్షించండి మరియు దరఖాస్తు చేయండి](#subsidies)",
            'ta': "⚖️ **MSP (குறைந்தபட்ச ஆதரவு விலை)**\n\n📋 **நோக்கம்**: அறிவிக்கப்பட்ட விவசாய பயிர்களுக்கு உத்தரவாதமான குறைந்தபட்ச விலை\n\n📊 **கவரேஜ்**: 23 பயிர்கள் தானியங்கள், பருப்புகள், எண்ணெய் விதைகள் மற்றும் பருத்தி உள்ளிட்டவை\n\n✅ **பலன்கள்**: \n• விவசாயிகளுக்கு விலை பாதுகாப்பு\n• விலை சரிவுக்கு பாதுகாப்பு\n• பயிர் வைவித்தியத்தை ஊக்குவிக்கிறது\n• முதலீட்டிற்கு ந்யாயமான வருவாய் உறுதி\n\n📝 **தேவையான ஆவணங்கள்**: \n• உற்பத்தி விவரங்கள்\n• சேமிப்பு ரசீதுகள் (பொருந்தினால்)\n\n📱 **எவ்வாறு விற்க**: \n1. அறிவிக்கப்பட்ட பயிர்களை வளர்க்கவும்\n2. உற்பத்தியை அரசு கொள்முதல் மையங்களுக்கு கொண்டு வரவும்\n3. MSP விகிதங்களில் விற்கவும்\n4. வங்கி மாற்றம் மூலம் கட்டணம்\n\n🌐 **அதிகாரபூர்வ இணையத்தளம்**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[திட்டங்களைப் பார்க்கவும் மற்றும் விண்ணப்பிக்கவும்](#subsidies)",
            'bn': "⚖️ **MSP (ন্যূনতম সহায়ক মূল্য)**\n\n📋 **উদ্দেশ্য**: ঘোষিত কৃষি ফসলের জন্য নিশ্চিত ন্যূনতম মূল্য\n\n📊 **কভারেজ**: 23টি ফসল শস্য, ডাল, তেলবীজ এবং তুলা সহ\n\n✅ **সুবিধা**: \n• কৃষকদের জন্য মূল্য নিরাপত্তা\n• মূল্য ধসের বিরুদ্ধে সুরক্ষা\n• ফসল বৈচিত্র্য উৎসাহিত করে\n• বিনিয়োগের উপর ন্যায্য রিটার্ন নিশ্চিত করে\n\n📝 **প্রয়োজনীয় নথিপত্র**: \n• উত্পাদন বিবরণ\n• স্টোরেজ রশিদ (প্রযোজ্য হলে)\n\n📱 **কীভাবে বিক্রি করবেন**: \n1. ঘোষিত ফসল জন্মান\n2. উৎপাদন সরকারি ক্রয় কেন্দ্রে আনুন\n3. MSP হারে বিক্রি করুন\n4. ব্যাংক স্থানান্তরের মাধ্যমে অর্থ প্রদান\n\n🌐 **অফিসিয়াল ওয়েবসাইট**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[পরিকল্পনাগুলি দেখুন এবং আবেদন করুন](#subsidies)",
            'mr': "⚖️ **MSP (किमान आधार किंमत)**\n\n📋 **उद्देश**: जाहीरात केलेल्या शेतीच्या पिकांसाठी हमी किमान किंमत\n\n📊 **कव्हरेज**: 23 पिके धान्य, डाळी, तेलबियाणे आणि कापूस सह\n\n✅ **फायदे**: \n• शेतकऱ्यांसाठी किंमत सुरक्षा\n• किंमत घसरण्यापासून संरक्षण\n• पीक वैविध्यपूर्ण करण्यास प्रोत्साहन\n• गुंतवणुकीवर न्याय्य रिटर्न खातरजे करणे\n\n📝 **आवश्यक कागदपत्रे**: \n• उत्पादन तपशील\n• साठवण रसीदी (लागू असल्यास)\n\n📱 **कसे विकावे**: \n1. जाहीरात केलेली पिके जन्मविणे\n2. उत्पादन सरकारी खरेदी केंद्रांमध्ये आणा\n3. MSP दरांवर विका\n4. बँक हस्तांतरणाद्वारे देय\n\n🌐 **अधिकृत संकेतस्थळ**: [agricoop.gov.in](https://agricoop.gov.in)\n\n[योजना पहा आणि अर्ज करा](#subsidies)"
        };
        
        return translations[key]?.[lang] || translations[key]?.['en'] || 'Response not available in selected language.';
    }
    
    getSmartDefaultResponse(msg) {
        // Check for specific topics BEFORE generic question word handling
        
        // Pest control specific
        if (msg.match(/control.*pest|pest.*control|kill.*pest|pest.*kill|remove.*pest/)) {
            return {
                message: "Pest Control Methods: 1) Identify the pest first. 2) Neem oil spray (10ml/liter) - organic option. 3) Chemical pesticides - use as per label. 4) Spray early morning or evening. 5) Repeat after 7 days. 6) Maintain field hygiene. 7) Use sticky traps. 8) Encourage natural predators. For specific pest identification, describe the pest or upload photo.",
                type: 'general'
            };
        }
        
        // Extract key crop names
        const crops = {
            'rice': 'rice/paddy',
            'paddy': 'rice/paddy',
            'wheat': 'wheat',
            'cotton': 'cotton',
            'maize': 'maize/corn',
            'corn': 'maize/corn',
            'sugarcane': 'sugarcane',
            'tomato': 'tomato',
            'potato': 'potato',
            'onion': 'onion',
            'chilli': 'chilli/pepper',
            'pepper': 'chilli/pepper'
        };
        
        let detectedCrop = null;
        for (const [key, value] of Object.entries(crops)) {
            if (msg.includes(key)) {
                detectedCrop = value;
                break;
            }
        }
        
        // Provide crop-specific intelligent responses
        if (detectedCrop) {
            if (msg.includes('how') || msg.includes('grow') || msg.includes('cultivation')) {
                return {
                    message: `To grow ${detectedCrop}: 1) Prepare soil properly (get soil test done). 2) Use certified seeds. 3) Sow at right time based on season. 4) Apply recommended fertilizers. 5) Maintain proper irrigation. 6) Control pests and diseases. 7) Harvest at right maturity. For detailed ${detectedCrop} cultivation guide, contact your agricultural officer or start the backend for AI-powered detailed advice.`,
                    type: 'general'
                };
            }
            if (msg.includes('fertilizer') || msg.includes('nutrient')) {
                return {
                    message: `Fertilizer for ${detectedCrop}: Apply NPK based on soil test. General recommendation - Apply basal dose at sowing, then top dressing during growth stages. Use organic manure to improve soil health. Specific doses vary by soil type and target yield. Get soil tested for precise recommendations.`,
                    type: 'general'
                };
            }
            if (msg.includes('disease') || msg.includes('problem')) {
                return {
                    message: `Common ${detectedCrop} diseases: Watch for leaf spots, wilting, or discoloration. Remove infected plants immediately. Apply appropriate fungicides. Maintain field hygiene. Practice crop rotation. For specific disease identification, upload a photo through the query form or consult an agricultural officer.`,
                    type: 'general'
                };
            }
            if (msg.includes('yield') || msg.includes('production')) {
                return {
                    message: `To increase ${detectedCrop} yield: 1) Use high-yielding varieties. 2) Proper soil preparation and testing. 3) Timely sowing. 4) Balanced fertilization. 5) Proper irrigation management. 6) Timely pest/disease control. 7) Good agronomic practices. 8) Harvest at right time.`,
                    type: 'general'
                };
            }
        }
        
        // Try to give context-aware response based on question words
        if (msg.includes('how')) {
            return {
                message: `I can help with 'how to' questions! Examples:
• How to control pests?
• How to improve soil quality?
• How to increase crop yield?
• How to get government subsidy?
• How to apply fertilizer?

Please ask your specific question with details (crop name, issue, location) for better guidance.`,
                type: 'general'
            };
        }
        
        if (msg.includes('what')) {
            return {
                message: `I can answer 'what' questions:
• What fertilizer for [crop]?
• What is the best variety?
• What are current market prices?
• What pest is this?
• What crops grow in [season]?

Please provide more details for accurate answers.`,
                type: 'general'
            };
        }
        
        if (msg.includes('when')) {
            return {
                message: `I can help with 'when' questions:
• When to plant [crop]?
• When to harvest?
• When to apply fertilizer?
• When to irrigate?
• When is the best selling time?

Specify your crop and region for accurate timing.`,
                type: 'general'
            };
        }
        
        if (msg.includes('why')) {
            return {
                message: `I can explain 'why' issues occur:
• Why leaves are yellowing?
• Why crops not growing well?
• Why yield is low?
• Why plants are wilting?

Describe your situation in detail (crop, symptoms, when started) for diagnosis.`,
                type: 'general'
            };
        }
        
        if (msg.includes('where')) {
            return {
                message: `I can guide you on 'where' questions:
• Where to sell crops for best price?
• Where to buy quality seeds?
• Where to apply for schemes?
• Where to get soil tested?

Mention your location for specific guidance.`,
                type: 'general'
            };
        }
        
        if (msg.includes('which') || msg.includes('best')) {
            return {
                message: `I can recommend 'which/best' options:
• Which crop for my soil?
• Which variety gives high yield?
• Which fertilizer is best?
• Which season for planting?

Provide details (soil type, region, season) for accurate recommendations.`,
                type: 'general'
            };
        }
        
        // If question contains specific agricultural terms, give relevant response
        if (msg.match(/yellow|pale|chlorosis/)) {
            return {
                message: "Yellow leaves usually indicate: 1) Nitrogen deficiency (most common). 2) Iron deficiency (check pH). 3) Waterlogging. 4) Disease. Solution: Apply urea for nitrogen, maintain proper drainage, get soil tested. If problem persists, upload photo through query form.",
                type: 'general'
            };
        }
        
        if (msg.match(/not growing|slow growth|stunted/)) {
            return {
                message: "Slow growth reasons: 1) Nutrient deficiency (get soil test). 2) Poor soil quality. 3) Water stress (too much/little). 4) Pest/disease attack. 5) Improper pH. Solutions: Soil testing, balanced fertilization, proper irrigation, pest control.",
                type: 'general'
            };
        }
        
        if (msg.match(/subsidy|scheme|loan|support/)) {
            return {
                message: "Government support available: PM-KISAN (₹6000/year), Crop Insurance (PMFBY), Kisan Credit Card (KCC), Equipment subsidies, Soil Health Card, Minimum Support Price (MSP). Visit nearest Krishi Vigyan Kendra or agriculture office with Aadhaar card for registration.",
                type: 'general'
            };
        }
        
        // General fallback with suggestions
        return {
            message: "I'm your farming assistant! Ask me specific questions like:\n\n❓ 'Which soil is best for rice?'\n❓ 'How to control aphids in cotton?'\n❓ 'When to plant wheat in Punjab?'\n❓ 'What fertilizer for tomato?'\n❓ 'Why are my leaves turning yellow?'\n\n💡 Tip: Include crop name, your issue/question, and location for best answers!\n\nFor advanced AI analysis, please start the backend server.",
            type: 'general'
        };
    }
}

// Initialize chatbot when page loads
let aiChatbot;
document.addEventListener('DOMContentLoaded', () => {
    aiChatbot = new AIChatbot();
});

// Update language when changed
document.addEventListener('languageChanged', (e) => {
    if (aiChatbot) {
        aiChatbot.currentLanguage = e.detail.language;
        // Update welcome message
        const welcomeMsg = document.querySelector('.chat-message.bot-message .message-text');
        if (welcomeMsg) {
            welcomeMsg.innerHTML = aiChatbot.getWelcomeMessage();
        }
        // Update input placeholder
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.placeholder = aiChatbot.getInputPlaceholder();
        }
    }
});
