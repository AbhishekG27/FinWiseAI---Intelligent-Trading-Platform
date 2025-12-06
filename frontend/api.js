/**
 * FinWiseAI Frontend API Client
 * Connects frontend to backend APIs
 */

const API_BASE_URL = 'http://localhost:8000/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    const config = { ...defaultOptions, ...options };
    
    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }

    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Authentication APIs
const authAPI = {
    register: async (email, username, password, fullName) => {
        return apiCall('/auth/register', {
            method: 'POST',
            body: { email, username, password, full_name: fullName }
        });
    },
    
    login: async (email, password) => {
        const response = await apiCall('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        if (response.access_token) {
            localStorage.setItem('auth_token', response.access_token);
        }
        return response;
    },
    
    logout: () => {
        localStorage.removeItem('auth_token');
    },
    
    isAuthenticated: () => {
        return !!localStorage.getItem('auth_token');
    }
};

// NLP APIs
const nlpAPI = {
    parse: async (text, userId = null) => {
        return apiCall('/nlp/parse', {
            method: 'POST',
            body: { text, user_id: userId }
        });
    },
    
    getAnalyses: async (userId = null, limit = 10) => {
        const params = new URLSearchParams();
        if (userId) params.append('user_id', userId);
        params.append('limit', limit);
        return apiCall(`/nlp/analyses?${params}`);
    }
};

// Chat APIs
const chatAPI = {
    sendMessage: async (message, userId, sessionId = null, useRAG = true) => {
        return apiCall('/chat/message', {
            method: 'POST',
            body: { message, user_id: userId, session_id: sessionId, use_rag: useRAG }
        });
    },
    
    getSessions: async (userId) => {
        return apiCall(`/chat/sessions/${userId}`);
    },
    
    getSession: async (sessionId) => {
        return apiCall(`/chat/session/${sessionId}`);
    },
    
    // Realtime Chat APIs
    createRealtimeSession: async (userId) => {
        return apiCall('/chat/realtime/create', {
            method: 'POST',
            body: { user_id: userId }
        });
    },
    
    connectRealtime: (sessionId, callbacks) => {
        const ws = new WebSocket(`ws://localhost:8000/api/chat/realtime/${sessionId}`);
        
        ws.onopen = () => {
            if (callbacks.onOpen) callbacks.onOpen();
        };
        
        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (callbacks.onMessage) callbacks.onMessage(data);
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
                if (callbacks.onError) callbacks.onError(error);
            }
        };
        
        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            if (callbacks.onError) callbacks.onError(error);
        };
        
        ws.onclose = () => {
            if (callbacks.onClose) callbacks.onClose();
        };
        
        return {
            sendText: (text) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'text', text }));
                }
            },
            sendAudio: (audioBase64) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'audio', audio: audioBase64 }));
                }
            },
            sendImage: (imageBase64, format = 'png') => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'image', image: imageBase64, format }));
                }
            },
            sendFunctionResult: (functionCallId, result) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ 
                        type: 'function_call_result', 
                        function_call_id: functionCallId,
                        result: result
                    }));
                }
            },
            close: () => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'close' }));
                }
                ws.close();
            }
        };
    }
};

// Portfolio APIs
const portfolioAPI = {
    create: async (userId, name, holdings) => {
        return apiCall('/portfolio/create', {
            method: 'POST',
            body: { user_id: userId, name, holdings }
        });
    },
    
    analyze: async (holdings) => {
        return apiCall('/portfolio/analyze', {
            method: 'POST',
            body: holdings
        });
    },
    
    optimize: async (holdings, riskTolerance = 'moderate', targetReturn = null) => {
        return apiCall('/portfolio/optimize', {
            method: 'POST',
            body: { holdings, risk_tolerance: riskTolerance, target_return: targetReturn }
        });
    },
    
    getUserPortfolios: async (userId) => {
        return apiCall(`/portfolio/user/${userId}`);
    },
    
    getPortfolio: async (portfolioId) => {
        return apiCall(`/portfolio/${portfolioId}`);
    },
    
    updatePortfolio: async (portfolioId, holdings) => {
        return apiCall(`/portfolio/${portfolioId}`, {
            method: 'PUT',
            body: holdings
        });
    }
};

// Expense APIs
const expenseAPI = {
    create: async (userId, amount, description, category = null, date = null, tripId = null, merchant = null) => {
        return apiCall('/expenses/create', {
            method: 'POST',
            body: { user_id: userId, amount, description, category, date, trip_id: tripId, merchant }
        });
    },
    
    getUserExpenses: async (userId, startDate = null, endDate = null, category = null) => {
        const params = new URLSearchParams();
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);
        if (category) params.append('category', category);
        return apiCall(`/expenses/user/${userId}?${params}`);
    },
    
    analyze: async (userId, period = 'month') => {
        return apiCall(`/expenses/analyze/${userId}?period=${period}`);
    },
    
    getCategories: async () => {
        return apiCall('/expenses/categories');
    }
};

// Trip APIs
const tripAPI = {
    create: async (userId, name, destination, startDate, endDate, budget, participants) => {
        return apiCall('/trips/create', {
            method: 'POST',
            body: { user_id: userId, name, destination, start_date: startDate, end_date: endDate, budget, participants }
        });
    },
    
    getUserTrips: async (userId) => {
        return apiCall(`/trips/user/${userId}`);
    },
    
    getTrip: async (tripId) => {
        return apiCall(`/trips/${tripId}`);
    },
    
    addExpense: async (tripId, userId, amount, description, category = 'travel') => {
        return apiCall(`/trips/${tripId}/expense`, {
            method: 'POST',
            body: { user_id: userId, amount, description, category }
        });
    },
    
    splitExpense: async (expenseId, splits) => {
        return apiCall('/trips/split', {
            method: 'POST',
            body: { expense_id: expenseId, splits }
        });
    }
};

// Market Data APIs
const marketAPI = {
    getStock: async (symbol) => {
        return apiCall(`/market/stock/${symbol}`);
    },
    
    getMultipleStocks: async (symbols) => {
        return apiCall('/market/stocks', {
            method: 'POST',
            body: symbols
        });
    },
    
    getMarketSummary: async () => {
        return apiCall('/market/summary');
    },
    
    getHistoricalData: async (symbol, period = '1mo') => {
        return apiCall(`/market/historical/${symbol}?period=${period}`);
    }
};

// Analytics APIs
const analyticsAPI = {
    getDashboard: async (userId) => {
        return apiCall(`/analytics/dashboard/${userId}`);
    }
};

// Agent APIs
const agentAPI = {
    execute: async (taskType, parameters, userId) => {
        return apiCall('/agents/execute', {
            method: 'POST',
            body: { task_type: taskType, parameters, user_id: userId }
        });
    },
    
    getUserTasks: async (userId) => {
        return apiCall(`/agents/tasks/${userId}`);
    }
};

// Export all APIs
window.FinWiseAPI = {
    auth: authAPI,
    nlp: nlpAPI,
    chat: chatAPI,
    portfolio: portfolioAPI,
    expense: expenseAPI,
    trip: tripAPI,
    market: marketAPI,
    analytics: analyticsAPI,
    agent: agentAPI
};

