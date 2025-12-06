// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile menu toggle
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Handle navigation links - check if it's a page link or section link
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // If it's a page link (contains .html), let it navigate normally
            if (href.includes('.html')) {
                // Allow normal page navigation
                return;
            }
            
            // If it's a section link (starts with #), handle smooth scrolling
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(href);
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Scroll to section function - works for both page navigation and section scrolling
    window.scrollToSection = function(sectionId) {
        // If sectionId is a page name, navigate to that page
        if (sectionId === 'demo' || sectionId === 'features' || sectionId === 'technology' || 
            sectionId === 'solution' || sectionId === 'problems' || sectionId === 'about') {
            window.location.href = sectionId + '.html';
            return;
        }
        
        // If it's a section ID, scroll to it
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    // Initialize page-specific functionality
    initializePageFeatures();
    
    // Load API client
    if (typeof window.FinWiseAPI === 'undefined') {
        const script = document.createElement('script');
        script.src = 'api.js';
        document.head.appendChild(script);
    }
});

// NLP Demo functionality
function initializeNLPDemo() {
    const parseBtn = document.getElementById('parse-btn');
    const userInput = document.getElementById('user-input');
    const modeBtns = document.querySelectorAll('.mode-btn');
    
    // Parse button click handler
    parseBtn.addEventListener('click', function() {
        const inputText = userInput.value.trim();
        if (inputText) {
            parseIntent(inputText);
        } else {
            alert('Please enter some text to parse');
        }
    });

    // Enter key handler for textarea
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) {
            parseIntent(this.value.trim());
        }
    });

    // Mode button handlers
    modeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            modeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const mode = this.dataset.mode;
            switchMode(mode);
        });
    });

    // Example buttons functionality
    const exampleBtns = document.querySelectorAll('.example-btn');
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const example = this.dataset.example;
            if (userInput) {
                userInput.value = example;
                parseIntent(example);
            }
        });
    });
}

async function parseIntent(text) {
    // Use real NLP API
    const parseBtn = document.getElementById('parse-btn');
    parseBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Parsing...';
    parseBtn.disabled = true;

    try {
        const userId = getCurrentUserId();
        const results = await window.FinWiseAPI.nlp.parse(text, userId);
        displayResults(results);
    } catch (error) {
        console.error('NLP parsing error:', error);
        // Fallback to simulated processing
        const results = simulateNLPProcessing(text);
        displayResults(results);
    } finally {
        parseBtn.innerHTML = '<i class="fas fa-magic"></i> Parse Intent';
        parseBtn.disabled = false;
    }
}

function simulateNLPProcessing(text) {
    // Simulate intent classification
    const intents = {
        'invest': ['invest', 'investment', 'buy', 'purchase', 'stock', 'shares'],
        'expense': ['expense', 'spend', 'cost', 'bill', 'payment'],
        'budget': ['budget', 'plan', 'allocate', 'money'],
        'analysis': ['analyze', 'review', 'report', 'summary'],
        'advice': ['advice', 'recommend', 'suggest', 'help']
    };

    let detectedIntent = 'general';
    let confidence = 0.85;
    
    for (const [intent, keywords] of Object.entries(intents)) {
        if (keywords.some(keyword => text.toLowerCase().includes(keyword))) {
            detectedIntent = intent;
            confidence = 0.92;
            break;
        }
    }

    // Simulate entity extraction
    const entities = [];
    const amountMatch = text.match(/₹[\d,]+/g);
    if (amountMatch) {
        entities.push({ type: 'amount', value: amountMatch[0], confidence: 0.95 });
    }

    const timeMatch = text.match(/\b(today|tomorrow|next week|this month|year|month)\b/i);
    if (timeMatch) {
        entities.push({ type: 'time', value: timeMatch[0], confidence: 0.88 });
    }

    const categoryMatch = text.match(/\b(stocks|bonds|food|transportation|entertainment|housing)\b/i);
    if (categoryMatch) {
        entities.push({ type: 'category', value: categoryMatch[0], confidence: 0.90 });
    }

    return {
        intent: detectedIntent,
        entities: entities,
        confidence: confidence,
        context: generateContext(detectedIntent, entities)
    };
}

function generateContext(intent, entities) {
    const contexts = {
        'invest': 'User is interested in making investment decisions',
        'expense': 'User is tracking or discussing expenses',
        'budget': 'User is planning or managing budget',
        'analysis': 'User wants financial analysis or reports',
        'advice': 'User is seeking financial advice or recommendations',
        'general': 'General financial inquiry'
    };
    
    let context = contexts[intent] || contexts.general;
    
    if (entities.length > 0) {
        context += ` with specific parameters: ${entities.map(e => e.value).join(', ')}`;
    }
    
    return context;
}

function displayResults(results) {
    document.getElementById('intent-result').textContent = results.intent;
    document.getElementById('confidence-result').textContent = `${Math.round(results.confidence * 100)}%`;
    document.getElementById('context-result').textContent = results.context;
    
    const entitiesContainer = document.getElementById('entities-result');
    entitiesContainer.innerHTML = '';
    
    if (results.entities.length > 0) {
        results.entities.forEach(entity => {
            const entityTag = document.createElement('span');
            entityTag.className = 'entity-tag';
            entityTag.textContent = `${entity.type}: ${entity.value}`;
            entitiesContainer.appendChild(entityTag);
        });
    } else {
        entitiesContainer.textContent = 'No entities detected';
    }
}

function switchMode(mode) {
    const userInput = document.getElementById('user-input');
    
    switch(mode) {
        case 'voice':
            userInput.placeholder = 'Click to start voice recording...';
            // In a real implementation, this would integrate with Web Speech API
            break;
        case 'gesture':
            userInput.placeholder = 'Gesture recognition mode activated...';
            // In a real implementation, this would integrate with camera/gesture recognition
            break;
        default:
            userInput.placeholder = 'Enter your financial query here... (e.g., "I want to invest ₹5,00,000 in stocks")';
    }
}

// Chat Interface functionality
let realtimeChatConnection = null;
let currentRealtimeSessionId = null;

function initializeChatInterface() {
    const chatInput = document.getElementById('chat-input-field');
    const sendBtn = document.getElementById('send-btn');
    const quickBtns = document.querySelectorAll('.quick-btn');
    const chatMessages = document.getElementById('chat-messages');
    const realtimeToggle = document.getElementById('realtime-toggle');
    const audioRecordBtn = document.getElementById('audio-record-btn');
    const imageUploadBtn = document.getElementById('image-upload-btn');

    // Initialize realtime chat if toggle exists
    if (realtimeToggle) {
        realtimeToggle.addEventListener('change', async function() {
            if (this.checked) {
                await enableRealtimeChat();
            } else {
                disableRealtimeChat();
            }
        });
    }

    // Audio recording
    let mediaRecorder = null;
    let audioChunks = [];
    
    if (audioRecordBtn) {
        audioRecordBtn.addEventListener('click', async function() {
            if (mediaRecorder && mediaRecorder.state === 'recording') {
                // Stop recording
                mediaRecorder.stop();
                this.innerHTML = '<i class="fas fa-microphone"></i>';
                this.classList.remove('recording');
            } else {
                // Start recording
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    mediaRecorder = new MediaRecorder(stream);
                    audioChunks = [];
                    
                    mediaRecorder.ondataavailable = (event) => {
                        audioChunks.push(event.data);
                    };
                    
                    mediaRecorder.onstop = async () => {
                        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            const base64 = reader.result.split(',')[1];
                            if (realtimeChatConnection) {
                                realtimeChatConnection.sendAudio(base64);
                            }
                        };
                        reader.readAsDataURL(audioBlob);
                    };
                    
                    mediaRecorder.start();
                    this.innerHTML = '<i class="fas fa-stop"></i>';
                    this.classList.add('recording');
                } catch (error) {
                    console.error('Error accessing microphone:', error);
                    alert('Microphone access denied. Please enable microphone permissions.');
                }
            }
        });
    }

    // Image upload
    if (imageUploadBtn) {
        imageUploadBtn.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result.split(',')[1];
                    const format = file.type.split('/')[1];
                    if (realtimeChatConnection) {
                        realtimeChatConnection.sendImage(base64, format);
                        addMessage('📷 Image sent', 'user');
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Send message handler
    async function sendMessage() {
        const message = chatInput.value.trim();
        if (message) {
            addMessage(message, 'user');
            chatInput.value = '';
            
            // Use realtime if enabled
            if (realtimeChatConnection) {
                realtimeChatConnection.sendText(message);
                return;
            }
            
            // Show typing indicator
            const typingIndicator = document.createElement('div');
            typingIndicator.className = 'message bot-message';
            typingIndicator.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
            chatMessages.appendChild(typingIndicator);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            
            // Get AI response
            try {
                const response = await generateAIResponse(message);
                typingIndicator.remove();
                addMessage(response, 'bot');
            } catch (error) {
                typingIndicator.remove();
                addMessage('Sorry, I encountered an error. Please try again.', 'bot');
            }
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Quick action buttons
    quickBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const query = this.dataset.query;
            chatInput.value = query;
            sendMessage();
        });
    });
}

async function enableRealtimeChat() {
    try {
        const userId = getCurrentUserId();
        const result = await window.FinWiseAPI.chat.createRealtimeSession(userId);
        
        if (result.error && !result.fallback) {
            alert('Realtime chat unavailable: ' + result.error);
            return;
        }
        
        currentRealtimeSessionId = result.session_id;
        
        // Connect WebSocket
        realtimeChatConnection = window.FinWiseAPI.chat.connectRealtime(result.session_id, {
            onOpen: () => {
                addMessage('🟢 Realtime chat connected', 'system');
            },
            onMessage: async (data) => {
                // Handle different event types from OpenAI Realtime API
                if (data.type === 'connection.established') {
                    addMessage('✅ Connected to OpenAI Realtime API', 'system');
                } else if (data.type === 'response.text.delta') {
                    // Handle streaming text
                    updateLastMessage(data.delta, true);
                } else if (data.type === 'response.text.done') {
                    // Final text
                    updateLastMessage(data.text, false);
                } else if (data.type === 'response.audio_transcript.delta') {
                    // Streaming audio transcript
                    updateLastMessage(data.delta, true);
                } else if (data.type === 'response.audio_transcript.done') {
                    // Audio transcript complete
                    addMessage(`🎤 ${data.transcript}`, 'bot');
                } else if (data.type === 'response.audio.delta') {
                    // Streaming audio (base64)
                    // Could play audio here if needed
                } else if (data.type === 'response.audio.done') {
                    // Audio complete
                    addMessage('🔊 Audio response received', 'bot');
                } else if (data.type === 'response.function_call_arguments.done') {
                    // Function call received - execute it
                    const functionCall = data.function_call;
                    if (functionCall && realtimeChatConnection) {
                        const result = await executeFunctionCall(functionCall.name, functionCall.arguments);
                        // Send function result back
                        realtimeChatConnection.sendFunctionResult(functionCall.id, result);
                    }
                } else if (data.type === 'conversation.item.input_audio_transcription.completed') {
                    // Audio transcription completed
                    addMessage(`🎤 You said: ${data.transcript}`, 'user');
                } else if (data.type === 'error') {
                    addMessage(`❌ Error: ${data.error || 'Unknown error'}`, 'system');
                } else if (data.type === 'connection.closed') {
                    addMessage('🔴 Connection closed', 'system');
                }
            },
            onError: (error) => {
                console.error('Realtime chat error:', error);
                addMessage('❌ Connection error: ' + (error.message || 'Unknown error'), 'system');
            },
            onClose: () => {
                addMessage('🔴 Realtime chat disconnected', 'system');
            }
        });
        
    } catch (error) {
        console.error('Error enabling realtime chat:', error);
        alert('Failed to enable realtime chat: ' + error.message);
    }
}

async function executeFunctionCall(functionName, arguments_) {
    try {
        // Parse arguments if string
        let parsedArgs = arguments_;
        if (typeof arguments_ === 'string') {
            parsedArgs = JSON.parse(arguments_);
        }
        
        // Call backend to execute function
        const response = await fetch(`http://localhost:8000/api/chat/function`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                function_name: functionName,
                arguments: parsedArgs
            })
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error executing function:', error);
        return { error: String(error) };
    }
}

function disableRealtimeChat() {
    if (realtimeChatConnection) {
        realtimeChatConnection.close();
        realtimeChatConnection = null;
        addMessage('Realtime chat disabled', 'system');
    }
}

function updateLastMessage(text, isDelta) {
    const chatMessages = document.getElementById('chat-messages');
    const lastMessage = chatMessages.querySelector('.bot-message:last-child');
    
    if (isDelta && lastMessage) {
        // Append to existing message
        const content = lastMessage.querySelector('.message-content p');
        if (content) {
            content.textContent += text;
        }
    } else {
        // Create new message
        addMessage(text, 'bot');
    }
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addMessage(content, sender) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.innerHTML = `
        <p>${content}</p>
        <span class="message-time">${new Date().toLocaleTimeString()}</span>
    `;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function generateAIResponse(userMessage) {
    try {
        const userId = getCurrentUserId();
        if (!userId) {
            return generateFallbackResponse(userMessage);
        }
        
        // Get or create session
        let sessionId = getCurrentSessionId();
        if (!sessionId) {
            sessionId = null; // Will be created by backend
        }
        
        const response = await window.FinWiseAPI.chat.sendMessage(userMessage, userId, sessionId, true);
        
        // Store session ID
        if (response.session_id) {
            setCurrentSessionId(response.session_id);
        }
        
        return response.response;
    } catch (error) {
        console.error('Chat API error:', error);
        return generateFallbackResponse(userMessage);
    }
}

function generateFallbackResponse(userMessage) {
    const responses = {
        'portfolio': 'Your portfolio is performing well with a 12.5% YTD return. I recommend diversifying with some international stocks to reduce risk.',
        'expense': 'I\'ve analyzed your spending patterns. You\'re spending 18% more on dining this month. Consider meal planning to reduce costs.',
        'invest': 'Based on your risk profile, I suggest a balanced portfolio: 60% stocks, 30% bonds, 10% alternatives. Would you like specific recommendations?',
        'risk': 'Your current risk level is moderate. Your portfolio has good diversification, but consider adding some defensive stocks for stability.'
    };
    
    const lowerMessage = userMessage.toLowerCase();
    
    for (const [keyword, response] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    // Default responses
    const defaultResponses = [
        'I understand you\'re asking about your finances. Let me help you with that.',
        'That\'s a great question! Based on your financial data, I can provide some insights.',
        'I\'d be happy to help you with that financial matter. Could you provide more details?',
        'Let me analyze your situation and provide personalized recommendations.'
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// Trip Mode functionality
function initializeTripMode() {
    // Simulate real-time expense tracking
    updateExpenseProgress();
    
    // Simulate location updates
    updateLocation();
    
    // Simulate alerts
    generateTripAlerts();
}

function updateExpenseProgress() {
    const progressBar = document.querySelector('.expense-progress');
    const expenseText = document.querySelector('.expense-text');
    
    // Simulate spending updates
    let currentSpent = 1560;
    const totalBudget = 2400;
    
    setInterval(() => {
        // Randomly increase spending
        if (Math.random() < 0.3) {
            currentSpent += Math.floor(Math.random() * 50) + 10;
            const percentage = (currentSpent / totalBudget) * 100;
            
            progressBar.style.width = `${Math.min(percentage, 100)}%`;
            expenseText.textContent = `₹${currentSpent} / ₹${totalBudget} spent`;
            
            // Add new expense entry
            if (Math.random() < 0.5) {
                addExpenseEntry();
            }
        }
    }, 10000); // Update every 10 seconds
}

function addExpenseEntry() {
    const recentExpenses = document.querySelector('.recent-expenses');
    const expenses = [
        { icon: 'fas fa-utensils', text: 'Restaurant - ₹3,375', time: '2 hours ago' },
        { icon: 'fas fa-taxi', text: 'Taxi - ₹2,100', time: '4 hours ago' },
        { icon: 'fas fa-shopping-bag', text: 'Shopping - ₹5,025', time: '6 hours ago' },
        { icon: 'fas fa-coffee', text: 'Coffee - ₹900', time: '1 hour ago' }
    ];
    
    const expense = expenses[Math.floor(Math.random() * expenses.length)];
    
    const expenseEntry = document.createElement('div');
    expenseEntry.className = 'expense-entry';
    expenseEntry.innerHTML = `
        <i class="${expense.icon}"></i>
        <span>${expense.text}</span>
        <span class="time">${expense.time}</span>
    `;
    
    recentExpenses.insertBefore(expenseEntry, recentExpenses.firstChild);
    
    // Remove oldest entry if more than 3
    const entries = recentExpenses.querySelectorAll('.expense-entry');
    if (entries.length > 3) {
        entries[entries.length - 1].remove();
    }
}

function updateLocation() {
    const locations = [
        'New York, NY',
        'Times Square, NY',
        'Central Park, NY',
        'Brooklyn Bridge, NY',
        'Statue of Liberty, NY'
    ];
    
    setInterval(() => {
        const locationElement = document.querySelector('.trip-location span');
        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        locationElement.textContent = randomLocation;
    }, 30000); // Update every 30 seconds
}

function generateTripAlerts() {
    const alerts = [
        { type: 'warning', icon: 'fas fa-exclamation-triangle', text: 'Budget 75% used - consider reducing dining expenses' },
        { type: 'info', icon: 'fas fa-info-circle', text: 'Weather alert: Rain expected tomorrow' },
        { type: 'warning', icon: 'fas fa-exclamation-triangle', text: 'High spending detected in entertainment category' },
        { type: 'info', icon: 'fas fa-info-circle', text: 'Currency exchange rate favorable at current location' }
    ];
    
    setInterval(() => {
        if (Math.random() < 0.4) {
            const alert = alerts[Math.floor(Math.random() * alerts.length)];
            showTripAlert(alert);
        }
    }, 20000); // Check every 20 seconds
}

function showTripAlert(alert) {
    const alertsContainer = document.querySelector('.trip-card.alerts .card-content');
    const alertElement = document.createElement('div');
    alertElement.className = `trip-alert ${alert.type}`;
    alertElement.innerHTML = `
        <i class="${alert.icon}"></i>
        <span>${alert.text}</span>
    `;
    
    alertsContainer.appendChild(alertElement);
    
    // Remove after 10 seconds
    setTimeout(() => {
        alertElement.remove();
    }, 10000);
}

// Dashboard functionality
function initializeDashboard() {
    // Simulate real-time data updates
    updatePortfolioMetrics();
    updateExpenseAnalysis();
    updateRecommendations();
    updateAlerts();
}

function updatePortfolioMetrics() {
    const metrics = document.querySelectorAll('.metric-value');
    
    setInterval(() => {
        // Simulate portfolio value changes
        const currentValue = 125430;
        const change = (Math.random() - 0.5) * 2000;
        const newValue = currentValue + change;
        
        metrics[0].textContent = `₹${Math.round(newValue).toLocaleString()}`;
        
        // Update YTD return
        const returnValue = (Math.random() - 0.3) * 20;
        metrics[1].textContent = `${returnValue > 0 ? '+' : ''}${returnValue.toFixed(1)}%`;
        metrics[1].style.color = returnValue > 0 ? '#10b981' : '#ef4444';
    }, 5000);
}

function updateExpenseAnalysis() {
    const expenseItems = document.querySelectorAll('.expense-item span:last-child');
    
    setInterval(() => {
        expenseItems.forEach(item => {
            const currentValue = parseInt(item.textContent.replace('₹', ''));
            const change = Math.floor((Math.random() - 0.5) * 50);
            const newValue = Math.max(0, currentValue + change);
            item.textContent = `₹${newValue}`;
        });
    }, 8000);
}

function updateRecommendations() {
    const recommendations = [
        'Consider diversifying your portfolio with international stocks',
        'High spending detected in dining category',
        'Tax optimization opportunity available',
        'Emergency fund below recommended 6 months',
        'Consider refinancing your mortgage at current rates'
    ];
    
    setInterval(() => {
        if (Math.random() < 0.3) {
            const recommendation = recommendations[Math.floor(Math.random() * recommendations.length)];
            showRecommendation(recommendation);
        }
    }, 15000);
}

function showRecommendation(text) {
    const recommendationsContainer = document.querySelector('.dashboard-card.recommendations .card-content');
    const recommendationElement = document.createElement('div');
    recommendationElement.className = 'recommendation-item';
    recommendationElement.innerHTML = `
        <i class="fas fa-lightbulb"></i>
        <span>${text}</span>
    `;
    
    recommendationsContainer.appendChild(recommendationElement);
    
    // Remove after 15 seconds
    setTimeout(() => {
        recommendationElement.remove();
    }, 15000);
}

function updateAlerts() {
    const alerts = [
        { type: 'warning', icon: 'fas fa-exclamation-triangle', text: 'Market volatility detected' },
        { type: 'info', icon: 'fas fa-info-circle', text: 'Tax deadline approaching' },
        { type: 'warning', icon: 'fas fa-exclamation-triangle', text: 'Unusual spending pattern detected' },
        { type: 'info', icon: 'fas fa-info-circle', text: 'New investment opportunity available' }
    ];
    
    setInterval(() => {
        if (Math.random() < 0.25) {
            const alert = alerts[Math.floor(Math.random() * alerts.length)];
            showDashboardAlert(alert);
        }
    }, 12000);
}

function showDashboardAlert(alert) {
    const alertsContainer = document.querySelector('.dashboard-card.alerts .card-content');
    const alertElement = document.createElement('div');
    alertElement.className = `alert-item ${alert.type}`;
    alertElement.innerHTML = `
        <i class="${alert.icon}"></i>
        <span>${alert.text}</span>
    `;
    
    alertsContainer.appendChild(alertElement);
    
    // Remove after 12 seconds
    setTimeout(() => {
        alertElement.remove();
    }, 12000);
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatPercentage(value) {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

// User management helpers
function getCurrentUserId() {
    return parseInt(localStorage.getItem('user_id') || '1');
}

function setCurrentUserId(userId) {
    localStorage.setItem('user_id', userId.toString());
}

function getCurrentSessionId() {
    return parseInt(localStorage.getItem('chat_session_id'));
}

function setCurrentSessionId(sessionId) {
    localStorage.setItem('chat_session_id', sessionId.toString());
}

// Initialize animations on scroll
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all cards
    document.querySelectorAll('.arch-card, .dashboard-card, .trip-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Demo Tabs functionality
function initializeDemoTabs() {
    const demoTabs = document.querySelectorAll('.demo-tab');
    const demoPanels = document.querySelectorAll('.demo-panel');

    demoTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Remove active class from all tabs and panels
            demoTabs.forEach(t => t.classList.remove('active'));
            demoPanels.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding panel
            this.classList.add('active');
            document.getElementById(`${targetTab}-demo`).classList.add('active');
        });
    });
}

// Contact Form functionality
function initializeContactForm() {
    const form = document.getElementById('beta-signup-form');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            // Simulate form submission
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Joining Beta...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert('Thank you for your interest! We\'ll be in touch soon with beta access details.');
                form.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 2000);
        });
    }
}

// Page-specific initialization
function initializePageFeatures() {
    // Check which page we're on and initialize appropriate features
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Initialize features based on current page
    if (currentPage === 'demo.html') {
        initializeDemoTabs();
        initializeNLPDemo();
        initializeChatInterface();
        initializeTripMode();
        initializeDashboard();
    } else if (currentPage === 'problems.html') {
        initializeBenefitsDemo();
    } else if (currentPage === 'solution.html') {
        initializePortfolioDemo();
    } else if (currentPage === 'technology.html') {
        initializePerformanceDemo();
    } else if (currentPage === 'features.html') {
        initializeValueCalculator();
    } else if (currentPage === 'about.html') {
        initializeProjectDemo();
        initializeContactForm();
    } else if (currentPage === 'index.html') {
        initializeScrollAnimations();
    }
    
    // Initialize features that exist on all pages
    initializeScrollAnimations();
}

// Benefits Demo functionality
function initializeBenefitsDemo() {
    const analyzeBtn = document.getElementById('analyze-benefits-btn');
    const benefitsInput = document.getElementById('benefits-input');
    const exampleBtns = document.querySelectorAll('.benefits-examples .example-btn');
    
    if (analyzeBtn && benefitsInput) {
        analyzeBtn.addEventListener('click', function() {
            const scenario = benefitsInput.value.trim();
            if (scenario) {
                analyzeBenefits(scenario);
            }
        });
    }
    
    // Example buttons
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const example = this.getAttribute('data-example');
            benefitsInput.value = example;
            analyzeBenefits(example);
        });
    });
}

function analyzeBenefits(scenario) {
    const personalizedResult = document.getElementById('personalized-guidance-result');
    const educationalResult = document.getElementById('educational-support-result');
    const automationResult = document.getElementById('smart-automation-result');
    const securityResult = document.getElementById('security-privacy-result');
    
    // Simulate AI analysis
    setTimeout(() => {
        const benefits = getBenefitsAnalysis(scenario);
        
        personalizedResult.textContent = benefits.personalized;
        educationalResult.textContent = benefits.educational;
        automationResult.textContent = benefits.automation;
        securityResult.textContent = benefits.security;
        
        // Add animation
        [personalizedResult, educationalResult, automationResult, securityResult].forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = 'all 0.5s ease';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100);
        });
    }, 1000);
}

function getBenefitsAnalysis(scenario) {
    const benefits = {
        'retirement': {
            personalized: 'Custom retirement plan: Save ₹37,500/month for 30 years = ₹9.6Cr at retirement',
            educational: 'Interactive retirement calculator shows you need ₹20Cr for comfortable retirement',
            automation: 'Auto-invest ₹37,500/month in diversified portfolio (70% stocks, 30% bonds)',
            security: 'Your retirement data encrypted and never shared without consent'
        },
        'budget': {
            personalized: 'Your spending analysis: ₹2,40,000/month income, ₹2,10,000 expenses, ₹30,000 savings potential',
            educational: 'Budget breakdown: Housing 35%, Food 15%, Transport 12%, Entertainment 8%',
            automation: 'Smart categorization: 156 transactions analyzed, 94% accuracy',
            security: 'Bank-level encryption for all your financial data'
        },
        'invest': {
            personalized: 'Risk assessment: Conservative portfolio recommended (60% bonds, 40% stocks)',
            educational: 'Investment education: Start with ₹75,000 in index funds, expect 7% annual return',
            automation: 'Portfolio optimization: Rebalance quarterly, target 6% annual return with low risk',
            security: 'Secure integration with your investment accounts'
        },
        'travel': {
            personalized: 'Trip budget: ₹1,87,500 for 2-week Europe trip, ₹9,375/day spending limit',
            educational: 'Travel finance tips: Use travel cards, avoid ATM fees, budget for 20% extra',
            automation: 'Expense splitting: 4 travelers, ₹46,875 each, automated payment processing',
            security: 'Secure group expense management with privacy controls'
        }
    };
    
    const lowerScenario = scenario.toLowerCase();
    for (const [key, benefit] of Object.entries(benefits)) {
        if (lowerScenario.includes(key)) {
            return benefit;
        }
    }
    
    return {
        personalized: 'AI-driven personalized financial guidance tailored to your needs',
        educational: 'Interactive learning modules to improve your financial literacy',
        automation: 'Smart automation for complex financial tasks and decisions',
        security: 'Bank-level security with complete privacy and user control'
    };
}

// Portfolio Demo functionality
function initializePortfolioDemo() {
    const uploadArea = document.querySelector('.upload-area');
    const fileInput = document.getElementById('portfolio-file');
    const exampleBtns = document.querySelectorAll('.portfolio-examples .example-btn');
    
    // File upload handling
    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.background = '#f0f9ff';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.background = '#f8fafc';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.background = '#f8fafc';
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                analyzePortfolio('uploaded');
            }
        });
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                analyzePortfolio('uploaded');
            }
        });
    }
    
    // Example portfolio buttons
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const portfolioType = this.getAttribute('data-portfolio');
            analyzePortfolio(portfolioType);
        });
    });
}

async function analyzePortfolio(portfolioType) {
    const totalValueEl = document.getElementById('total-value');
    const riskScoreEl = document.getElementById('risk-score');
    const expectedReturnEl = document.getElementById('expected-return');
    const diversificationEl = document.getElementById('diversification');
    const recommendationsEl = document.getElementById('recommendations-list');
    
    try {
        // Get sample holdings based on portfolio type
        const holdings = getSampleHoldings(portfolioType);
        
        // Use real API
        const analysis = await window.FinWiseAPI.portfolio.analyze(holdings);
        
        totalValueEl.textContent = `₹${analysis.total_value.toLocaleString()}`;
        riskScoreEl.textContent = `${analysis.risk_score}/10`;
        expectedReturnEl.textContent = `${analysis.expected_return}% annually`;
        diversificationEl.textContent = `${analysis.diversification_score}/10`;
        recommendationsEl.innerHTML = analysis.recommendations.map(rec => `<div class="recommendation-item">• ${rec}</div>`).join('');
        
    } catch (error) {
        console.error('Portfolio analysis error:', error);
        // Fallback to mock data
        const analysis = getPortfolioAnalysis(portfolioType);
        totalValueEl.textContent = analysis.totalValue;
        riskScoreEl.textContent = analysis.riskScore;
        expectedReturnEl.textContent = analysis.expectedReturn;
        diversificationEl.textContent = analysis.diversification;
        recommendationsEl.innerHTML = analysis.recommendations.map(rec => `<div class="recommendation-item">• ${rec}</div>`).join('');
    }
    
    // Add animation
    [totalValueEl, riskScoreEl, expectedReturnEl, diversificationEl, recommendationsEl].forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        setTimeout(() => {
            el.style.transition = 'all 0.5s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 100);
    });
}

function getSampleHoldings(portfolioType) {
    const samples = {
        'conservative': [
            { name: 'Bond Fund', type: 'bond', value: 5625000, sector: 'Fixed Income', risk: 2, expected_return: 4.0 },
            { name: 'Stock Fund', type: 'stock', value: 3750000, sector: 'Equity', risk: 5, expected_return: 6.0 }
        ],
        'moderate': [
            { name: 'Stock Fund', type: 'stock', value: 3937500, sector: 'Equity', risk: 6, expected_return: 7.5 },
            { name: 'Bond Fund', type: 'bond', value: 1968750, sector: 'Fixed Income', risk: 3, expected_return: 4.5 },
            { name: 'REIT', type: 'real estate', value: 656250, sector: 'Real Estate', risk: 5, expected_return: 6.5 }
        ],
        'aggressive': [
            { name: 'Tech Stocks', type: 'stock', value: 9360000, sector: 'Technology', risk: 8, expected_return: 10.0 },
            { name: 'Growth Stocks', type: 'stock', value: 2340000, sector: 'Equity', risk: 7, expected_return: 9.0 }
        ],
        'retirement': [
            { name: 'Bond Fund', type: 'bond', value: 12825000, sector: 'Fixed Income', risk: 3, expected_return: 4.5 },
            { name: 'Stock Fund', type: 'stock', value: 12825000, sector: 'Equity', risk: 5, expected_return: 6.5 }
        ]
    };
    
    return samples[portfolioType] || samples['moderate'];
}

function getPortfolioAnalysis(portfolioType) {
    const portfolios = {
        'conservative': {
            totalValue: '₹93,75,000',
            riskScore: 'Low (2/10)',
            expectedReturn: '4.2% annually',
            diversification: 'Good (8 sectors)',
            recommendations: [
                'Consider adding 10% international bonds for better diversification',
                'Your portfolio is well-balanced for conservative growth',
                'Rebalance quarterly to maintain 60% bonds, 40% stocks ratio',
                'Consider increasing emergency fund to 6 months expenses'
            ]
        },
        'moderate': {
            totalValue: '₹65,62,500',
            riskScore: 'Medium (5/10)',
            expectedReturn: '6.8% annually',
            diversification: 'Very Good (12 sectors)',
            recommendations: [
                'Add 5% REITs for real estate exposure',
                'Consider increasing international allocation to 25%',
                'Your 70/30 stock/bond split is optimal for moderate risk',
                'Review expense ratios - some funds have high fees'
            ]
        },
        'aggressive': {
            totalValue: '₹1,17,00,000',
            riskScore: 'High (8/10)',
            expectedReturn: '9.2% annually',
            diversification: 'Excellent (15 sectors)',
            recommendations: [
                'Consider adding 5% bonds for stability',
                'Your tech concentration (35%) is high - diversify more',
                'Excellent growth potential but monitor volatility',
                'Consider tax-loss harvesting opportunities'
            ]
        },
        'retirement': {
            totalValue: '₹2,56,50,000',
            riskScore: 'Low-Medium (4/10)',
            expectedReturn: '5.5% annually',
            diversification: 'Good (10 sectors)',
            recommendations: [
                'Perfect for retirement - stable and diversified',
                'Consider increasing bond allocation as you approach retirement',
                'Your 50/50 allocation is conservative but appropriate',
                'Maximize 401k contributions to reduce tax burden'
            ]
        },
        'uploaded': {
            totalValue: '₹74,06,250',
            riskScore: 'Medium (6/10)',
            expectedReturn: '7.1% annually',
            diversification: 'Good (9 sectors)',
            recommendations: [
                'Portfolio analysis complete - 23 holdings identified',
                'Consider rebalancing - tech stocks overweighted',
                'Add international exposure - currently only 12%',
                'Your expense ratio is 0.85% - consider lower-cost options'
            ]
        }
    };
    
    return portfolios[portfolioType] || portfolios['moderate'];
}

// Performance Demo functionality
function initializePerformanceDemo() {
    const testBtns = document.querySelectorAll('.test-btn');
    
    testBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const testType = this.getAttribute('data-test');
            runPerformanceTest(testType);
        });
    });
}

function runPerformanceTest(testType) {
    const responseTimeEl = document.getElementById('response-time');
    const accuracyRateEl = document.getElementById('accuracy-rate');
    const userSatisfactionEl = document.getElementById('user-satisfaction');
    const costSavingsEl = document.getElementById('cost-savings');
    const performanceDetailsEl = document.getElementById('performance-details');
    
    // Simulate performance test
    setTimeout(() => {
        const results = getPerformanceResults(testType);
        
        responseTimeEl.textContent = results.responseTime;
        accuracyRateEl.textContent = results.accuracyRate;
        userSatisfactionEl.textContent = results.userSatisfaction;
        costSavingsEl.textContent = results.costSavings;
        performanceDetailsEl.innerHTML = results.details.map(detail => `<div class="detail-item">• ${detail}</div>`).join('');
        
        // Add animation
        [responseTimeEl, accuracyRateEl, userSatisfactionEl, costSavingsEl, performanceDetailsEl].forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = 'all 0.5s ease';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100);
        });
    }, 1200);
}

function getPerformanceResults(testType) {
    const results = {
        'system': {
            responseTime: '1.2 seconds',
            accuracyRate: '99.7%',
            userSatisfaction: '4.8/5.0',
            costSavings: '₹1,80,000/year',
            details: [
                'Server response time: 120ms average',
                'Database queries: 45ms average',
                'API calls: 200ms average',
                'Uptime: 99.9% (8.76 hours downtime/year)',
                'Concurrent users: 10,000+ supported'
            ]
        },
        'ai': {
            responseTime: '0.8 seconds',
            accuracyRate: '96.3%',
            userSatisfaction: '4.9/5.0',
            costSavings: '₹2,40,000/year',
            details: [
                'NLP processing: 300ms average',
                'Model inference: 150ms average',
                'Sentiment analysis: 200ms average',
                'Portfolio optimization: 400ms average',
                'AI accuracy: 96.3% on financial predictions'
            ]
        },
        'accuracy': {
            responseTime: '2.1 seconds',
            accuracyRate: '94.7%',
            userSatisfaction: '4.7/5.0',
            costSavings: '₹1,35,000/year',
            details: [
                'Market prediction accuracy: 94.7%',
                'Risk assessment accuracy: 96.1%',
                'Portfolio optimization: 92.3%',
                'Expense categorization: 98.5%',
                'Financial advice relevance: 95.2%'
            ]
        },
        'user': {
            responseTime: '1.5 seconds',
            accuracyRate: '97.1%',
            userSatisfaction: '4.8/5.0',
            costSavings: '₹3,37,500/year',
            details: [
                'Average user savings increase: ₹3,37,500/year',
                'Financial literacy improvement: 87%',
                'Decision-making speed: 3x faster',
                'User retention rate: 94%',
                'Net Promoter Score: 78'
            ]
        }
    };
    
    return results[testType] || results['system'];
}

// Value Calculator functionality
function initializeValueCalculator() {
    const calculateBtn = document.getElementById('calculate-value-btn');
    
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function() {
            calculateUserValue();
        });
    }
}

function calculateUserValue() {
    const monthlyIncome = parseFloat(document.getElementById('monthly-income').value) || 5000;
    const savingsRate = parseInt(document.getElementById('savings-rate').value) || 10;
    const experience = document.getElementById('investment-experience').value || 'intermediate';
    
    const savingsIncreaseEl = document.getElementById('savings-increase');
    const returnImprovementEl = document.getElementById('return-improvement');
    const timeSavedEl = document.getElementById('time-saved');
    const totalValueEl = document.getElementById('total-value');
    const breakdownEl = document.getElementById('value-breakdown');
    
    // Simulate calculation
    setTimeout(() => {
        const results = calculateValueResults(monthlyIncome, savingsRate, experience);
        
        savingsIncreaseEl.textContent = results.savingsIncrease;
        returnImprovementEl.textContent = results.returnImprovement;
        timeSavedEl.textContent = results.timeSaved;
        totalValueEl.textContent = results.totalValue;
        breakdownEl.innerHTML = results.breakdown.map(item => `<div class="breakdown-item">• ${item}</div>`).join('');
        
        // Add animation
        [savingsIncreaseEl, returnImprovementEl, timeSavedEl, totalValueEl, breakdownEl].forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = 'all 0.5s ease';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100);
        });
    }, 1000);
}

function calculateValueResults(income, savingsRate, experience) {
    const annualIncome = income * 12;
    const currentSavings = annualIncome * (savingsRate / 100);
    
    // Calculate improvements based on experience level
    let savingsImprovement, returnImprovement, timeSaved, totalValue;
    
    if (experience === 'beginner') {
        savingsImprovement = Math.round(currentSavings * 0.4); // 40% improvement
        returnImprovement = '+2.3% annually';
        timeSaved = '8 hours/month';
        totalValue = Math.round(savingsImprovement + (currentSavings * 0.023));
    } else if (experience === 'intermediate') {
        savingsImprovement = Math.round(currentSavings * 0.25); // 25% improvement
        returnImprovement = '+1.8% annually';
        timeSaved = '6 hours/month';
        totalValue = Math.round(savingsImprovement + (currentSavings * 0.018));
    } else { // advanced
        savingsImprovement = Math.round(currentSavings * 0.15); // 15% improvement
        returnImprovement = '+1.2% annually';
        timeSaved = '4 hours/month';
        totalValue = Math.round(savingsImprovement + (currentSavings * 0.012));
    }
    
    const breakdown = [
        `Savings optimization: ₹${savingsImprovement.toLocaleString()}/year`,
        `Investment return improvement: ${returnImprovement}`,
        `Time savings: ${timeSaved} (worth ₹${Math.round(totalValue * 0.3).toLocaleString()})`,
        `Reduced financial stress: Priceless`,
        `ROI: ${Math.round((totalValue / 120) * 100)}% annually`
    ];
    
    return {
        savingsIncrease: `+₹${savingsImprovement.toLocaleString()}/year`,
        returnImprovement: returnImprovement,
        timeSaved: timeSaved,
        totalValue: `₹${totalValue.toLocaleString()}/year`,
        breakdown: breakdown
    };
}

// Project Demo functionality
function initializeProjectDemo() {
    const testBtn = document.getElementById('test-project-btn');
    const projectInput = document.getElementById('project-input');
    const exampleBtns = document.querySelectorAll('.project-examples .example-btn');
    
    if (testBtn && projectInput) {
        testBtn.addEventListener('click', function() {
            const project = projectInput.value.trim();
            if (project) {
                testProject(project);
            }
        });
    }
    
    // Example buttons
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const example = this.getAttribute('data-example');
            projectInput.value = example;
            testProject(example);
        });
    });
}

function testProject(project) {
    const nlpApplicationResult = document.getElementById('nlp-application-result');
    const systemIntegrationResult = document.getElementById('system-integration-result');
    const performanceMetricsResult = document.getElementById('performance-metrics-result');
    const projectSuccessResult = document.getElementById('project-success-result');
    
    setTimeout(() => {
        const test = getProjectTest(project);
        
        nlpApplicationResult.textContent = test.nlp;
        systemIntegrationResult.textContent = test.integration;
        performanceMetricsResult.textContent = test.metrics;
        projectSuccessResult.textContent = test.success;
        
        // Add animation
        [nlpApplicationResult, systemIntegrationResult, performanceMetricsResult, projectSuccessResult].forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = 'all 0.5s ease';
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100);
        });
    }, 1000);
}

function getProjectTest(project) {
    const tests = {
        'financial future': {
            nlp: 'Intent Recognition + Entity Extraction + Sentiment Analysis',
            integration: 'Yahoo Finance API + News APIs + ML Models',
            metrics: 'Response time: 2.3s, Accuracy: 96%, User satisfaction: 4.8/5',
            success: 'Comprehensive financial planning system operational'
        },
        'complete analysis': {
            nlp: 'Multi-intent Processing + Context Understanding',
            integration: 'Full tech stack integration with real-time data',
            metrics: 'Processing: 1.8s, Coverage: 100%, Reliability: 99.9%',
            success: 'End-to-end financial analysis pipeline working'
        },
        'investment strategy': {
            nlp: 'Financial Domain NLP + Risk Assessment Language',
            integration: 'Portfolio APIs + Market Data + AI Models',
            metrics: 'Strategy generation: 3.2s, Backtesting: 95% accuracy',
            success: 'AI-powered investment strategy system deployed'
        },
        'workflow optimization': {
            nlp: 'Process Understanding + Automation Language',
            integration: 'Workflow APIs + Task Automation + Monitoring',
            metrics: 'Optimization: 2.1s, Efficiency gain: 40%, Error rate: 0.1%',
            success: 'Complete workflow optimization system active'
        }
    };
    
    const lowerProject = project.toLowerCase();
    for (const [key, test] of Object.entries(tests)) {
        if (lowerProject.includes(key)) {
            return test;
        }
    }
    
    return {
        nlp: 'Advanced NLP pipeline with financial domain expertise',
        integration: 'Seamless integration of all system components',
        metrics: 'High performance across all key indicators',
        success: 'Complete FinWiseAI system successfully operational'
    };
}
